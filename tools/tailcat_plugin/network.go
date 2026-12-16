//go:build !android && !ios && !js

package tailcat_plugin

import (
	"context"
	"net/http"
	"slices"
	"strings"
	"sync"
	"time"

	"github.com/tailscale/tailcat"
	"github.com/yumenaka/comigo/config"
	"tailscale.com/types/key"
	"tailscale.com/types/logger"
)

const Available = true

// lifecycle 串行启停，等待旧网络退出时不能持有设备列表锁。
var lifecycle, mu sync.Mutex
var active *node

type member struct {
	ID, Name, Base string
	Address        tailcat.Addr
	Admin          bool
}
type roster struct {
	Members []member
	Blocked []string
}

type node struct {
	identity, discoveryKey key.NodePrivate
	group                  []byte
	groupKey               string
	discovery              tailcat.ConnInfo
	self                   member
	server                 tailcat.Server
	allowed                sync.Map
	peers                  map[int]*peer
	list                   roster
	seen                   map[string]time.Time
	lastReport             time.Time
	state                  string
	leader                 bool
	cancel                 context.CancelFunc
	done                   chan struct{}
}

// Apply 重建节点，保留独立的 Tailscale 会话。
func Apply(handler http.Handler) {
	lifecycle.Lock()
	defer lifecycle.Unlock()
	mu.Lock()
	old := active
	active = nil
	mu.Unlock()
	if old != nil {
		old.cancel()
		<-old.done
	}
	c := config.GetCfg()
	if handler == nil || !c.EnableTailcat {
		return
	}
	k, err := identity()
	if err != nil {
		return
	}
	n := newNode(k, c)
	ctx, cancel := context.WithCancel(context.Background())
	n.cancel = cancel
	mu.Lock()
	active = n
	mu.Unlock()
	go n.serve(ctx, handler)
}

// serve 书库和管理心跳使用不同的 Tailcat 服务，普通 HTTP 不暴露发现接口。
func (n *node) serve(ctx context.Context, h http.Handler) {
	defer close(n.done)
	defer n.server.Close()
	n.server.Logf = logger.Discard
	for {
		startup, cancel := context.WithTimeout(ctx, 20*time.Second)
		ln, err := n.server.Listen(startup, "tcp", ":80")
		cancel()
		if err == nil {
			srv := http.Server{Handler: h, ReadHeaderTimeout: 10 * time.Second}
			defer srv.Close()
			go srv.Serve(ln)
			break
		}
		// 启动时可能尚未联网，保留节点并重新尝试注册。
		mu.Lock()
		n.state = "tailcat_searching"
		mu.Unlock()
		select {
		case <-ctx.Done():
			return
		case <-time.After(heartbeat):
		}
	}
	// 组内控制端口只接收已认证设备的心跳和接管前的存活确认。
	direct, err := n.server.Listen(ctx, "tcp", ":81")
	if err != nil {
		mu.Lock()
		n.state = "tailcat_failed"
		mu.Unlock()
		return
	}
	control := http.Server{Handler: n.heartbeatHandler(&n.server), ReadTimeout: 8 * time.Second, WriteTimeout: 8 * time.Second}
	defer control.Close()
	go control.Serve(direct)
	n.run(ctx)
	mu.Lock()
	defer mu.Unlock()
	for _, p := range n.peers {
		p.close()
	}
}

// valid 限制发现消息只能声明官方区域和本组的 Tailcat 阅读服务。
func (n *node) valid(v member) bool {
	info, err := tailcat.ParseAddr(v.Address)
	if err != nil || len(info.Region) != 0 || info.RegionID < 301 || info.RegionID > 304 || info.ServerPublic.NodePublic.IsZero() || len(v.Name) > 256 || v.Base != config.NormalizeBasePath(v.Base) || strings.ContainsAny(v.Base, "?#\\") {
		return false
	}
	want := tailcat.PresharedKey(derive(n.group, "psk/"+info.ServerPublic.NodePublic.UntypedHexString()))
	return info.PresharedKey.Equal(want)
}

// reconcile 只改动已离线或发生变化的端口。先持久化端口和踢出名单，再发布新权限。
func (n *node) reconcile(next roster) error {
	if slices.Equal(n.list.Members, next.Members) && slices.Equal(n.list.Blocked, next.Blocked) {
		return nil
	}
	cfg := config.GetCfg()
	if cfg.TailcatKey != n.groupKey {
		return context.Canceled
	}
	entries := slices.Clone(cfg.TailcatPeers)
	peers := map[string]member{}
	for _, v := range next.Members {
		if v.ID == n.self.ID || slices.Contains(next.Blocked, v.ID) || !n.valid(v) {
			continue
		}
		peers[v.ID] = v
		if slices.ContainsFunc(entries, func(p config.TailcatPeer) bool { return p.ID == v.ID }) {
			continue
		}
		port := freePort(entries)
		if port != 0 {
			entries = append(entries, config.TailcatPeer{ID: v.ID, Port: port})
		}
	}
	if !slices.Equal(entries, cfg.TailcatPeers) || !slices.Equal(next.Blocked, cfg.TailcatBlocked) {
		_, err := config.ChangeConfig(true, func(c *config.Config) error {
			if c.TailcatKey != cfg.TailcatKey || !slices.Equal(c.TailcatPeers, cfg.TailcatPeers) {
				return context.Canceled
			}
			c.TailcatPeers = entries
			c.TailcatBlocked = slices.Clone(next.Blocked)
			return c.ValidateTailcat()
		})
		if err != nil {
			return err
		}
	}
	n.list = next
	for port, p := range n.peers {
		if v, ok := peers[p.member.ID]; ok && v == p.member {
			continue
		}
		n.allowed.Delete(p.in)
		n.server.DisconnectClient(p.in)
		p.close()
		delete(n.peers, port)
	}
	for _, e := range entries {
		if v, ok := peers[e.ID]; ok && n.peers[e.Port] == nil {
			n.peers[e.Port] = n.startPeer(e, v)
		}
	}
	return nil
}
