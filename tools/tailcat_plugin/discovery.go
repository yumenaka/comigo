//go:build !android && !ios && !js

package tailcat_plugin

import (
	"bytes"
	"context"
	"encoding/json"
	"errors"
	"io"
	"math/rand/v2"
	"net"
	"net/http"
	"slices"
	"time"

	"github.com/tailscale/tailcat"
	"tailscale.com/types/key"
	"tailscale.com/types/logger"
)

const (
	heartbeat  = time.Second
	retryDelay = 250 * time.Millisecond
	// 两轮双通道超时约 5 秒；普通设备多保留几秒，避免抖动时反复拆建隧道。
	takeoverDelay = 5 * time.Second
	memberTTL     = 16 * time.Second
)

var denied = errors.New("tailcat_blocked")
var pending = errors.New("tailcat_starting")

// rank 按本届主节点观察到的上线顺序排列管理员，普通成员不参与接管。
func (r roster) rank(id string) int {
	rank := 0
	for _, v := range r.Members {
		if v.Admin {
			rank++
			if v.ID == id {
				return rank
			}
		}
	}
	return 0
}

// register 自动登记经过隧道认证的设备，重复心跳不改变顺序。
func (n *node) register(v member, now time.Time) error {
	if slices.Contains(n.list.Blocked, v.ID) {
		return denied
	}
	next := n.list
	i := slices.IndexFunc(next.Members, func(m member) bool { return m.ID == v.ID })
	n.seen[v.ID] = now
	if i >= 0 && next.Members[i] == v {
		return nil
	}
	next.Members = slices.Clone(next.Members)
	if i < 0 {
		next.Members = append(next.Members, v)
	} else {
		next.Members[i] = v
	}
	return n.reconcile(next)
}

// heartbeatHandler 身份取自 WireGuard 握手，禁止在请求体冒用其他节点。
func (n *node) heartbeatHandler(s *tailcat.Server) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		addr, err := net.ResolveTCPAddr("tcp", r.RemoteAddr)
		if err != nil {
			w.WriteHeader(400)
			return
		}
		id, ok := s.PeerKey(addr)
		// 管理员从会合地址反查当前提供发现服务的节点。
		if ok && s == &n.server && r.Method == http.MethodHead {
			// 只有既有设备隧道能询问最近一次成功报到的时间是否仍有效。
			mu.Lock()
			alive := n.leader || time.Since(n.lastReport) < 4*heartbeat
			mu.Unlock()
			if alive {
				w.WriteHeader(http.StatusOK)
			} else {
				w.WriteHeader(http.StatusNoContent)
			}
			return
		}
		if ok && s != &n.server && r.Method == http.MethodGet {
			io.WriteString(w, n.self.ID)
			return
		}
		owner := id.UntypedHexString()
		if s == &n.server {
			// 备用通道用设备对密钥，映射回登记的设备身份。
			value, allowed := n.allowed.Load(id)
			if !allowed {
				w.WriteHeader(503)
				return
			}
			owner = value.(string)
		}
		var v member
		if !ok || r.Method != "POST" || json.NewDecoder(http.MaxBytesReader(w, r.Body, 8192)).Decode(&v) != nil || v.ID != owner || !n.valid(v) {
			w.WriteHeader(400)
			return
		}
		mu.Lock()
		if active != n || !n.leader {
			mu.Unlock()
			w.WriteHeader(503)
			return
		}
		err = n.register(v, time.Now())
		list := n.list
		mu.Unlock()
		if err != nil {
			if err == denied {
				w.WriteHeader(403)
			} else {
				w.WriteHeader(500)
			}
			return
		}
		json.NewEncoder(w).Encode(list)
	}
}

// takeover 移除失联主节点，保留其他设备的顺序和封禁记录，等待重新报到。
func (n *node) takeover(now time.Time) roster {
	next := roster{Members: []member{n.self}, Blocked: n.list.Blocked}
	for i, m := range n.list.Members {
		if i > 0 && m.ID != n.self.ID {
			next.Members = append(next.Members, m)
			n.seen[m.ID] = now
		}
	}
	return next
}

// lead 在组内会合地址和已建立的设备隧道上同时接收心跳。
func (n *node) lead(ctx context.Context, cold bool) error {
	// 冷启动没有上一届名单，先用独立探测身份确认是否已有管理员，避免争抢同一地址。
	if cold && n.directoryOwner(ctx) != "" {
		return nil
	}
	s := &tailcat.Server{Key: n.discoveryKey, RegionID: n.discovery.RegionID, PresharedKey: n.discovery.PresharedKey, Logf: logger.Discard}
	defer s.Close()
	startup, cancel := context.WithTimeout(ctx, 15*time.Second)
	ln, err := s.Listen(startup, "tcp", ":80")
	cancel()
	if err != nil {
		return err
	}
	srv := http.Server{Handler: n.heartbeatHandler(s), ReadTimeout: 8 * time.Second, WriteTimeout: 8 * time.Second}
	defer srv.Close()
	stopped := make(chan error, 1)
	go func() { stopped <- srv.Serve(ln) }()
	// 同时冷启动时先反查会合地址，确认归属前不发布名单或接受管理操作。
	if cold {
		select {
		case <-ctx.Done():
			return ctx.Err()
		case <-time.After(2 * time.Second):
		}
	}
	// 已经按顺序完成失联复核时，限制反查耗时，后续仍周期检查归属。
	probe := ctx
	if !cold {
		var cancel context.CancelFunc
		probe, cancel = context.WithTimeout(ctx, 1400*time.Millisecond)
		defer cancel()
	}
	owner := n.directoryOwner(probe)
	// 冷启动必须反查到本机。已排队的首备还经过两轮双通道失联复核。
	if owner != n.self.ID && (cold || owner != "") {
		return nil
	}
	mu.Lock()
	err = n.reconcile(n.takeover(time.Now()))
	if err == nil {
		n.leader = true
		n.state = "tailcat_ready"
	}
	mu.Unlock()
	if err != nil {
		return err
	}
	ticker := time.NewTicker(heartbeat)
	defer ticker.Stop()
	check := time.NewTimer(heartbeat + rand.N(heartbeat))
	defer check.Stop()
	for {
		select {
		case <-ctx.Done():
			return ctx.Err()
		case err := <-stopped:
			return err
		case <-check.C:
			// 同时冷启动或网络分区恢复后，让未占用会合地址的管理员退回队列。
			if owner := n.directoryOwner(ctx); owner != "" && owner != n.self.ID {
				return nil
			}
			check.Reset(8*time.Second + rand.N(heartbeat))
		case now := <-ticker.C:
			mu.Lock()
			next := n.list
			next.Members = slices.DeleteFunc(slices.Clone(next.Members), func(m member) bool {
				return m.ID != n.self.ID && now.Sub(n.seen[m.ID]) > memberTTL
			})
			if len(next.Members) != len(n.list.Members) && n.reconcile(next) == nil {
				for id, t := range n.seen {
					if now.Sub(t) > memberTTL {
						delete(n.seen, id)
					}
				}
			}
			mu.Unlock()
		}
	}
}

// heartbeatClient 限制底层拨号时间，HTTP 请求超时后拨号也能退出。
func heartbeatClient(tunnel *tailcat.Client, port uint16) *http.Client {
	const timeout = 5 * time.Second
	return &http.Client{Timeout: timeout, Transport: &http.Transport{DialContext: func(ctx context.Context, _, _ string) (net.Conn, error) {
		ctx, cancel := context.WithTimeout(ctx, timeout)
		defer cancel()
		return tunnel.DialTCPPort(ctx, port)
	}}}
}

// directoryClient 建立独立的发现连接，网络故障时整体重建会话。
func (n *node) directoryClient(k key.NodePrivate) (*http.Client, func()) {
	tunnel := &tailcat.Client{Key: k, Server: n.discovery.Addr(), Logf: logger.Discard}
	client := heartbeatClient(tunnel, 80)
	return client, func() { client.CloseIdleConnections(); tunnel.Close() }
}

// peerByID 在持有 mu 时按设备定位现有隧道，网络请求在锁外执行。
func (n *node) peerByID(id string) *peer {
	for _, p := range n.peers {
		if p.member.ID == id {
			return p
		}
	}
	return nil
}

// confirmLoss 只在准备接管时询问其余成员。任何近期成功的心跳都否决接管；
// 若本机和所有成员失联，至少等待一个完整的成员过期窗口。
func (n *node) confirmLoss(ctx context.Context, leader string) bool {
	mu.Lock()
	var tunnels []*tailcat.Client
	for _, p := range n.peers {
		if p.member.ID != leader && p.client.Load() != nil {
			tunnels = append(tunnels, p.client.Load())
		}
	}
	alone := len(n.list.Members) <= 2 || time.Since(n.lastReport) > memberTTL
	mu.Unlock()
	if len(tunnels) == 0 {
		return alone
	}
	ctx, cancel := context.WithTimeout(ctx, time.Second)
	defer cancel()
	replies := make(chan int, len(tunnels))
	for _, tunnel := range tunnels {
		go func() {
			client := heartbeatClient(tunnel, 81)
			defer client.CloseIdleConnections()
			req, _ := http.NewRequestWithContext(ctx, http.MethodHead, "http://discovery/", nil)
			resp, err := client.Do(req)
			if err != nil {
				replies <- 0
				return
			}
			resp.Body.Close()
			replies <- resp.StatusCode
		}()
	}
	confirmed := false
	for range tunnels {
		switch <-replies {
		case http.StatusOK:
			return false
		case http.StatusNoContent:
			confirmed = true
		}
	}
	return confirmed || alone
}

// reportDirect 通过已建立的阅读隧道向指定管理员确认主节点身份。
func (n *node) reportDirect(ctx context.Context, id string) (roster, error) {
	mu.Lock()
	var tunnel *tailcat.Client
	if p := n.peerByID(id); p != nil {
		tunnel = p.client.Load()
	}
	mu.Unlock()
	if tunnel == nil {
		return roster{}, errors.New("no leader tunnel")
	}
	client := heartbeatClient(tunnel, 81)
	defer client.CloseIdleConnections()
	return n.report(ctx, client, 1100*time.Millisecond)
}

// reportBackup 换届时交替询问首备和原主节点，抖动结束后及时恢复报到。
func (n *node) reportBackup(ctx context.Context, id, previous string) (roster, error) {
	ctx, cancel := context.WithTimeout(ctx, 4*time.Second)
	defer cancel()
	for {
		list, err := n.reportDirect(ctx, id)
		if err == nil || err == denied {
			return list, err
		}
		id, previous = previous, id
		select {
		case <-ctx.Done():
			return roster{}, ctx.Err()
		case <-time.After(retryDelay):
		}
	}
}

// directoryOwner 反查会合地址，超时只表示未知，不能当作已取得所有权。
func (n *node) directoryOwner(ctx context.Context) string {
	// 探测身份与正式心跳分开，退位后可立即向新主节点报到。
	raw := n.identity.Raw32()
	client, closeClient := n.directoryClient(private(derive(raw[:], "probe")))
	defer closeClient()
	req, _ := http.NewRequestWithContext(ctx, "GET", "http://discovery/", nil)
	resp, err := client.Do(req)
	if err != nil {
		return ""
	}
	defer resp.Body.Close()
	id, err := io.ReadAll(io.LimitReader(resp.Body, 65))
	if err != nil || resp.StatusCode != 200 || len(id) != 64 {
		return ""
	}
	return string(id)
}

// report 只向组内约定的发现服务发送身份和阅读端点。
func (n *node) report(ctx context.Context, client *http.Client, timeout time.Duration) (roster, error) {
	ctx, cancel := context.WithTimeout(ctx, timeout)
	defer cancel()
	var list roster
	data, _ := json.Marshal(n.self)
	req, _ := http.NewRequestWithContext(ctx, "POST", "http://discovery/", bytes.NewReader(data))
	resp, err := client.Do(req)
	if err != nil {
		return list, err
	}
	defer resp.Body.Close()
	if resp.StatusCode == 403 {
		return list, denied
	}
	if resp.StatusCode != 200 {
		return list, pending
	}
	if err = json.NewDecoder(io.LimitReader(resp.Body, 1<<20)).Decode(&list); err != nil {
		return list, err
	}
	if len(list.Members) == 0 || !list.Members[0].Admin || !slices.Contains(list.Members, n.self) {
		return list, errors.New("invalid roster")
	}
	return list, nil
}

// election 同时检查失联时长和连续失败次数，单次慢请求或系统唤醒不会立即触发接管。
type election struct {
	deadline time.Time
	misses   int
}

// reset 首备等待两轮双通道探测，后续管理员按顺序错峰。
func (e *election) reset(now time.Time, rank int) {
	e.misses = 0
	e.deadline = now.Add(time.Duration(max(1, rank-1)) * takeoverDelay)
}

// missed 封禁期间期限为空，禁止自行接管。
func (e *election) missed(now time.Time) bool {
	e.misses++
	return !e.deadline.IsZero() && e.misses >= 2 && !now.Before(e.deadline)
}

// run 正常时复用心跳连接。发现失败后经原主节点的阅读隧道复核，换届时直接询问首备。
func (n *node) run(ctx context.Context) {
	var vote election
	if !slices.Contains(n.list.Blocked, n.self.ID) {
		vote.deadline = time.Now().Add(8 * time.Second)
	}
	var client *http.Client
	var closeClient func()
	defer func() {
		if client != nil {
			closeClient()
		}
	}()
	for ctx.Err() == nil {
		if client == nil {
			client, closeClient = n.directoryClient(n.identity)
		}
		members := n.list.Members
		cold := len(members) == 0
		timeout := 1400 * time.Millisecond
		if cold || vote.misses >= 2 {
			timeout = 4 * time.Second
		}
		list, err := n.report(ctx, client, timeout)
		if err != nil && err != denied && err != pending {
			// 跨区首次握手可能较慢，保留首轮正在建立的会话，再给一次报到机会。
			if !cold || vote.misses > 0 {
				closeClient()
				client = nil
			}
			if !cold {
				list, err = n.reportDirect(ctx, members[0].ID)
				if err != nil && err != denied && err != pending && vote.misses == 1 {
					for _, m := range members[1:] {
						if m.Admin {
							if m.ID != n.self.ID {
								list, err = n.reportBackup(ctx, m.ID, members[0].ID)
							}
							break
						}
					}
				}
			}
		}
		mu.Lock()
		if active != n {
			mu.Unlock()
			return
		}
		delay := heartbeat
		promote := false
		switch err {
		case nil:
			n.lastReport = time.Now()
			n.state = "tailcat_ready"
			if n.reconcile(list) != nil {
				n.state = "tailcat_failed"
			}
			vote.reset(time.Now(), list.rank(n.self.ID))
		case pending:
			// 已收到候选节点响应，等待其完成会合地址确认。
			if !vote.deadline.IsZero() {
				vote.reset(time.Now(), n.list.rank(n.self.ID))
			}
			delay = retryDelay
		case denied:
			vote.deadline = time.Time{}
			n.state = "tailcat_blocked"
			n.reconcile(roster{Blocked: []string{n.self.ID}})
		default:
			delay = retryDelay
			promote = vote.missed(time.Now()) && n.self.Admin
			// 管理心跳丢失但书库仍有新响应时，留一轮时间让原主节点恢复。
			if promote && !cold && vote.misses == 2 {
				p := n.peerByID(members[0].ID)
				if p != nil && time.Since(p.status.Load().(connection).lastOK) < 2*time.Second {
					promote = false
				}
			}
			if n.state != "tailcat_blocked" {
				n.state = "tailcat_searching"
				if cold && n.self.Admin {
					delay = retryDelay + rand.N(time.Second)
				}
			}
		}
		mu.Unlock()
		if promote && ctx.Err() == nil && (cold || n.confirmLoss(ctx, members[0].ID)) {
			err := n.lead(ctx, cold)
			vote = election{deadline: time.Now().Add(2 * takeoverDelay)}
			delay = retryDelay
			mu.Lock()
			n.leader = false
			n.state = "tailcat_searching"
			if err != nil {
				n.state = "tailcat_failed"
			}
			mu.Unlock()
		}
		select {
		case <-ctx.Done():
			return
		case <-time.After(delay):
		}
	}
}
