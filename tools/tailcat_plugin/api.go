//go:build !android && !ios && !js

package tailcat_plugin

import (
	"fmt"
	"net"
	"net/url"
	"slices"
	"strconv"

	"github.com/labstack/echo/v4"
	"github.com/tailscale/tailcat"
	"github.com/yumenaka/comigo/assets"
	"github.com/yumenaka/comigo/config"
	"github.com/yumenaka/comigo/tools"
)

// Register 管理接口沿用 ComiGo 登录和只读检查。
func Register(g *echo.Group) {
	g.GET("/tailcat-status", status)
	g.POST("/tailcat/peers", changePeer)
	g.POST("/tailcat/key", revealKey)
}

// revealKey 仅在明确点击显示或复制时返回密钥。无登录保护时仅允许本机，
// 自定义请求头不在跨域许可清单中，避免其他网站直接读取。
func revealKey(c echo.Context) error {
	r := c.Request()
	cfg := config.GetCfg()
	if cfg.ReadOnlyMode || r.Header.Get("X-Comigo-Reveal") != "1" {
		return echo.ErrForbidden
	}
	if !assets.IsWailsWebViewRequest(r) {
		if origin := r.Header.Get("Origin"); origin != "" {
			u, err := url.Parse(origin)
			if err != nil || u.Host != r.Host {
				return echo.ErrForbidden
			}
		}
		if !cfg.RequiresAuth() {
			host, _, err := net.SplitHostPort(r.RemoteAddr)
			if err != nil || !net.ParseIP(host).IsLoopback() || !tools.IsLoopbackHost((&url.URL{Host: r.Host}).Hostname()) {
				return echo.ErrForbidden
			}
		}
	}
	c.Response().Header().Set("Cache-Control", "no-store")
	return c.String(200, cfg.TailcatKey)
}

type device struct {
	connection
	Name, URL, ID      string
	Port, Rank, Region int
	LAN                bool
	LANURLs            []string
}

// status 只返回展示信息，隐藏发现地址和组密钥。
func status(c echo.Context) error {
	mu.Lock()
	c.Response().Header().Set("Cache-Control", "no-store")
	n := active
	if n == nil {
		mu.Unlock()
		state := "not_connected"
		if config.GetCfg().EnableTailcat {
			state = "tailcat_failed"
		}
		return c.JSON(200, map[string]string{"state": state})
	}
	devices := make([]device, 0, len(n.peers))
	var ips []string
	for port, p := range n.peers {
		info, _ := tailcat.ParseAddr(p.member.Address)
		d := device{connection: p.status.Load().(connection), Name: p.member.Name, Port: port, LAN: p.entry.LAN, ID: p.member.ID, Rank: n.list.rank(p.member.ID), Region: int(info.RegionID)}
		if p.cancel != nil && d.State != "tailcat_port_error" {
			suffix := fmt.Sprintf(":%d%s/", port, p.member.Base)
			d.URL = "http://127.0.0.1" + suffix
			if d.LAN {
				if ips == nil {
					ips, _ = tools.GetIPList()
				}
				for _, ip := range ips {
					if net.ParseIP(ip).IsPrivate() {
						d.LANURLs = append(d.LANURLs, "http://"+ip+suffix)
					}
				}
			}
		}
		devices = append(devices, d)
	}
	rank := n.list.rank(n.self.ID)
	if rank == 1 && !n.leader {
		rank = 0
	}
	result := map[string]any{"state": n.state, "name": n.self.Name, "rank": rank, "leader": n.leader, "peers": devices, "blocked": n.list.Blocked}
	mu.Unlock()
	slices.SortFunc(devices, func(a, b device) int { return a.Port - b.Port })
	return c.JSON(200, result)

}

// freePort 不复用离线设备和已配置书库的本地地址。
func freePort(entries []config.TailcatPeer) int {
	used := map[int]bool{}
	for _, e := range entries {
		used[e.Port] = true
	}
	for _, raw := range config.GetCfg().StoreUrls {
		if u, err := url.Parse(raw); err == nil && tools.IsLoopbackHost(u.Hostname()) {
			p, _ := strconv.Atoi(u.Port())
			used[p] = true
		}
	}
	for port := 18081; port <= 65535; port++ {
		if used[port] {
			continue
		}
		if ln, err := listen(port, false); err == nil {
			ln.Close()
			return port
		}
	}
	return 0
}

// changePeer 踢出与解除由当前主节点执行，本机端口设置仅作用于本机。
func changePeer(c echo.Context) error {
	var req struct {
		Action, ID    string
		Port, NewPort int
		LAN           bool
	}
	if c.Bind(&req) != nil {
		return echo.ErrBadRequest
	}
	mu.Lock()
	defer mu.Unlock()
	n := active
	if n == nil {
		return echo.ErrConflict
	}
	if config.GetCfg().ReadOnlyMode {
		return echo.ErrForbidden
	}
	if req.Action == "kick" || req.Action == "unblock" {
		if !n.leader {
			return echo.ErrForbidden
		}
		next := n.list
		if req.Action == "kick" {
			if req.ID == n.self.ID {
				return echo.ErrForbidden
			}
			next.Members = slices.DeleteFunc(slices.Clone(next.Members), func(m member) bool { return m.ID == req.ID })
			if len(next.Members) == len(n.list.Members) {
				return echo.ErrNotFound
			}
			next.Blocked = append(slices.Clone(next.Blocked), req.ID)
		} else {
			next.Blocked = slices.DeleteFunc(slices.Clone(next.Blocked), func(id string) bool { return id == req.ID })
		}
		if err := n.reconcile(next); err != nil {
			return err
		}
		return c.NoContent(204)
	}
	p := n.peers[req.Port]
	if p == nil {
		return echo.ErrNotFound
	}
	e := p.entry
	if req.Action == "save" {
		e.Port, e.LAN = req.NewPort, req.LAN
		if e.Port != req.Port {
			if e.Port < 1 || e.Port > 65535 {
				return echo.ErrBadRequest
			}
			ln, err := listen(e.Port, e.LAN)
			if err != nil {
				return echo.NewHTTPError(409, "tailcat_port_error")
			}
			ln.Close()
		}
		_, err := config.ChangeConfig(true, func(c *config.Config) error {
			if c.ReadOnlyMode {
				return echo.ErrForbidden
			}
			if e.Port != req.Port {
				for _, raw := range c.StoreUrls {
					u, err := url.Parse(raw)
					if err == nil && tools.IsLoopbackHost(u.Hostname()) && u.Port() == strconv.Itoa(req.Port) {
						return echo.NewHTTPError(409, "tailcat_store_in_use")
					}
				}
			}
			i := slices.Index(c.TailcatPeers, p.entry)
			if i < 0 {
				return echo.ErrConflict
			}
			c.TailcatPeers[i] = e
			return c.ValidateTailcat()
		})
		if err != nil {
			return err
		}
	} else if req.Action != "retry" {
		return echo.ErrBadRequest
	}
	p.close()
	delete(n.peers, req.Port)
	n.peers[e.Port] = n.startPeer(e, p.member)
	return c.NoContent(204)
}
