//go:build !android && !ios && !js

package tailcat_plugin

import (
	"context"
	"fmt"
	"net"
	"net/http"
	"net/http/httputil"
	"net/netip"
	"strings"
	"sync/atomic"
	"time"

	"github.com/tailscale/tailcat"
	"github.com/yumenaka/comigo/config"
	"tailscale.com/types/key"
	"tailscale.com/types/logger"
)

type connection struct {
	State  string
	Path   string
	Millis int
	lastOK time.Time
}

type peer struct {
	entry     config.TailcatPeer
	member    member
	out       key.NodePrivate
	in        key.NodePublic
	status    atomic.Value
	client    atomic.Pointer[tailcat.Client]
	transport http.Transport
	server    http.Server
	cancel    context.CancelFunc
	done      chan struct{}
}

// listen 默认仅开放回环；选择共享时使用系统双栈监听。
func listen(port int, lan bool) (net.Listener, error) {
	host := "127.0.0.1"
	if lan {
		host = ""
	}
	return net.Listen("tcp", fmt.Sprintf("%s:%d", host, port))
}

// startPeer 即使远端离线也保留端口，启动冲突时明确报告。
func (n *node) startPeer(entry config.TailcatPeer, v member) *peer {
	p := &peer{entry: entry, member: v}
	var err error
	p.out, p.in, err = n.pair(v.ID)
	if err != nil {
		p.status.Store(connection{State: "tailcat_failed"})
		return p
	}
	n.allowed.Store(p.in, v.ID)
	ctx, cancel := context.WithCancel(context.Background())
	p.cancel = cancel
	p.done = make(chan struct{})
	p.status.Store(connection{State: "tailcat_waiting"})
	p.client.Store(p.newClient())
	p.transport.IdleConnTimeout = 30 * time.Second
	p.transport.DialContext = func(ctx context.Context, _, _ string) (net.Conn, error) {
		ctx, cancel := context.WithTimeout(ctx, 15*time.Second)
		defer cancel()
		tunnel := p.client.Load()
		conn, err := tunnel.DialTCPPort(ctx, 80)
		// 心跳重建隧道会中断正在进行的拨号。此时尚未发送 HTTP 数据，可安全改拨新会话一次。
		if err != nil && ctx.Err() == nil {
			if current := p.client.Load(); current != tunnel {
				return current.DialTCPPort(ctx, 80)
			}
		}
		return conn, err
	}
	p.server.Handler = p.proxy()
	p.server.ReadHeaderTimeout = 10 * time.Second
	go p.serve(ctx)
	return p
}

// newClient 各出站隧道使用独立身份，避免争用 DERP 会话。
func (p *peer) newClient() *tailcat.Client {
	return &tailcat.Client{Key: p.out, Server: p.member.Address, Logf: logger.Discard}
}

// close 停止接收新请求并释放连接。
func (p *peer) close() {
	if p.cancel == nil {
		return
	}
	p.cancel()
	p.server.Close()
	<-p.done
	p.transport.CloseIdleConnections()
	p.client.Load().Close()
}

// serve 端口临时被占用时重试原端口，避免已有书库链接失效。
func (p *peer) serve(ctx context.Context) {
	defer close(p.done)
	for {
		ln, err := listen(p.entry.Port, p.entry.LAN)
		if err == nil {
			p.status.Store(connection{State: "tailcat_waiting"})
			go p.server.Serve(ln)
			break
		}
		p.status.Store(connection{State: "tailcat_port_error"})
		select {
		case <-ctx.Done():
			return
		case <-time.After(heartbeat):
		}
	}
	// 用 HTTP 确认业务可达，再获取路径和延迟。
	failures := 0
	client := http.Client{Transport: &p.transport, Timeout: 2 * time.Second}
	for {
		st := connection{State: "tailcat_waiting"}
		req, _ := http.NewRequestWithContext(ctx, http.MethodHead, "http://peer/healthz", nil)
		if resp, err := client.Do(req); err == nil {
			resp.Body.Close()
			if resp.StatusCode == http.StatusOK {
				st.State = "connected"
				st.lastOK = time.Now()
				ping, cancel := context.WithTimeout(ctx, time.Second)
				if r, err := p.client.Load().DiscoPing(ping); err == nil {
					st.Millis = int(r.LatencySeconds*1000 + 0.5)
					if r.DERPRegionID != 0 {
						st.Path = "DERP · " + r.DERPRegionCode
					} else if ep, err := netip.ParseAddrPort(r.Endpoint); err == nil {
						st.Path = "IPv4"
						if ep.Addr().Is6() {
							st.Path = "IPv6"
						}
						st.Path += " · " + ep.Addr().String()
					}
				}
				cancel()
			}
		}
		p.status.Store(st)
		// 连续两次探测失败才重建，首次握手卡住也能自动恢复。
		delay := 2 * time.Second
		if st.State != "connected" {
			delay = retryDelay
			failures++
			if failures == 2 && ctx.Err() == nil {
				failures = 0
				p.transport.CloseIdleConnections()
				p.client.Swap(p.newClient()).Close()
			}
		} else {
			failures = 0
		}
		select {
		case <-ctx.Done():
			return
		case <-time.After(delay):
		}
	}
}

// proxy 保留路径、Host、WebSocket 和流式响应。浏览器按主机共享 Cookie，按设备隔离登录凭据。
func (p *peer) proxy() http.Handler {
	prefix := "tc_" + p.member.ID[:24] + "_"
	proxy := &httputil.ReverseProxy{
		Transport: &p.transport,
		Rewrite: func(r *httputil.ProxyRequest) {
			r.Out.URL.Scheme = "http"
			r.Out.URL.Host = "peer"
			r.Out.Header.Del("Cookie")
			for _, c := range r.In.Cookies() {
				if name, ok := strings.CutPrefix(c.Name, prefix); ok {
					c.Name = name
					r.Out.AddCookie(c)
				}
			}
		},
		ModifyResponse: func(r *http.Response) error {
			cookies := r.Cookies()
			r.Header.Del("Set-Cookie")
			for _, c := range cookies {
				c.Name = prefix + c.Name
				c.Domain = ""
				r.Header.Add("Set-Cookie", c.String())
			}
			return nil
		},
	}
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		addr, _ := netip.ParseAddrPort(r.RemoteAddr)
		ip := addr.Addr().Unmap()
		if !ip.IsLoopback() && !(p.entry.LAN && (ip.IsPrivate() || ip.IsLinkLocalUnicast())) {
			http.Error(w, "Forbidden", http.StatusForbidden)
			return
		}
		proxy.ServeHTTP(w, r)
	})
}
