//go:build !android && !ios && !js

package tailcat_plugin

import (
	"context"
	"crypto/rand"
	"net"
	"net/http"
	"net/http/httptest"
	"slices"
	"strings"
	"testing"
	"time"

	"github.com/labstack/echo/v4"
	"github.com/yumenaka/comigo/config"
	"tailscale.com/types/key"
)

// 验证同组跨区发现、独立阅读地址及双向握手密钥。
func TestDiscovery(t *testing.T) {
	c := config.Config{TailcatKey: rand.Text(), TailcatRegion: 304}
	a := newNode(key.NewNode(), &c)
	c.TailcatRegion = 301
	b := newNode(key.NewNode(), &c)
	if a.discovery.Addr() != b.discovery.Addr() || !a.valid(b.self) || a.self.Address == b.self.Address {
		t.Fatal("跨区发现地址错误")
	}
	out, in, err := a.pair(b.self.ID)
	if err != nil {
		t.Fatal(err)
	}
	other, back, err := b.pair(a.self.ID)
	if err != nil || out.Public() != back || other.Public() != in || in == back {
		t.Fatal("双向握手身份错误")
	}
	restarted := newNode(b.identity, &c)
	if restarted.self.ID != b.self.ID || restarted.self.Address == b.self.Address || restarted.discovery.Addr() != b.discovery.Addr() {
		t.Fatal("重启应只轮换阅读端点，保留设备与组身份")
	}
	c.TailcatKey = rand.Text()
	x := newNode(b.identity, &c)
	if a.discovery.Addr() == x.discovery.Addr() || a.valid(x.self) {
		t.Fatal("更换密钥后仍接受旧组")
	}
}

// 管理员排队时忽略普通成员，踢出的身份不能通过下一轮心跳自动复活。
func TestAdminOrder(t *testing.T) {
	r := roster{Members: []member{{ID: "first", Admin: true}, {ID: "reader"}, {ID: "second", Admin: true}, {ID: "third", Admin: true}}, Blocked: []string{"blocked"}}
	if r.rank("first") != 1 || r.rank("reader") != 0 || r.rank("second") != 2 || r.rank("third") != 3 {
		t.Fatal("管理员排序错误")
	}
	n := node{list: r, self: r.Members[2], seen: map[string]time.Time{}}
	now := time.Now()
	next := n.takeover(now)
	if !slices.Equal(next.Members, []member{r.Members[2], r.Members[1], r.Members[3]}) || next.rank("third") != 2 || !slices.Equal(next.Blocked, r.Blocked) || n.seen["reader"] != now {
		t.Fatal("接管未保留普通成员、管理员顺序或封禁名单")
	}
	n.list = next
	if n.register(member{ID: "blocked", Admin: true}, time.Now()) != denied {
		t.Fatal("踢出未生效")
	}
}

// 验证端口共享同一浏览器时，代理只转发当前设备的 Cookie。
func TestForwardCookies(t *testing.T) {
	remote := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.Header.Get("Cookie") != "jwt_token=remote" || r.URL.Path != "/books/" {
			t.Error("登录或基础路径错误")
		}
		http.SetCookie(w, &http.Cookie{Name: "jwt_token", Value: "updated", HttpOnly: true, Path: "/"})
	}))
	defer remote.Close()
	p := &peer{member: member{ID: strings.Repeat("a", 24)}}
	p.transport.DialContext = func(ctx context.Context, network, addr string) (net.Conn, error) {
		return net.Dial("tcp", remote.Listener.Addr().String())
	}
	defer p.transport.CloseIdleConnections()
	req := httptest.NewRequest("GET", "http://127.0.0.1/books/", nil)
	req.RemoteAddr = "127.0.0.1:1234"
	prefix := "tc_" + p.member.ID + "_"
	req.Header.Set("Cookie", "jwt_token=local; tc_other_jwt_token=other; "+prefix+"jwt_token=remote")
	w := httptest.NewRecorder()
	p.proxy().ServeHTTP(w, req)
	cookies := w.Result().Cookies()
	if len(cookies) != 1 || cookies[0].Name != prefix+"jwt_token" || !cookies[0].HttpOnly {
		t.Fatal("未隔离响应 Cookie")
	}
}

// 明文密钥只能由本机或已通过登录中间件的同源请求显式读取。
func TestRevealKey(t *testing.T) {
	old := config.CopyCfg()
	t.Cleanup(func() { config.ReplaceConfig(old) })
	cfg := old
	cfg.Username, cfg.Password = "", ""
	cfg.ReadOnlyMode = false
	cfg.TailcatKey = rand.Text()
	config.ReplaceConfig(cfg)
	e := echo.New()
	Register(e.Group("/api"))
	for _, tc := range []struct {
		addr, origin, header string
		status               int
	}{
		{"127.0.0.1:3000", "http://localhost", "1", 200},
		{"127.0.0.1:3000", "http://localhost", "", 403},
		{"127.0.0.1:3000", "http://example.org", "1", 403},
		{"192.168.1.2:3000", "http://localhost", "1", 403},
	} {
		req := httptest.NewRequest("POST", "http://localhost/api/tailcat/key", nil)
		req.RemoteAddr = tc.addr
		req.Header.Set("Origin", tc.origin)
		req.Header.Set("X-Comigo-Reveal", tc.header)
		rec := httptest.NewRecorder()
		e.ServeHTTP(rec, req)
		if rec.Code != tc.status || strings.Contains(rec.Body.String(), cfg.TailcatKey) != (tc.status == 200) {
			t.Errorf("密钥访问控制不符合预期 %v", tc)
		}
		if rec.Code == 200 && rec.Header().Get("Cache-Control") != "no-store" {
			t.Fatal("禁止缓存密钥响应")
		}
	}
}

// 端口被占用时应保留配置并重试；首次探测连续失败也应换掉失效会话。
func TestRecoverPeer(t *testing.T) {
	ln, err := listen(0, false)
	if err != nil {
		t.Fatal(err)
	}
	defer ln.Close()
	p := &peer{entry: config.TailcatPeer{Port: ln.Addr().(*net.TCPAddr).Port}, done: make(chan struct{})}
	ctx, cancel := context.WithCancel(t.Context())
	p.cancel = cancel
	initial := p.newClient()
	p.client.Store(initial)
	p.transport.DialContext = func(context.Context, string, string) (net.Conn, error) { return nil, net.ErrClosed }
	go p.serve(ctx)
	defer p.close()
	for limit := time.Now().Add(time.Second); p.status.Load() == nil && time.Now().Before(limit); {
		time.Sleep(10 * time.Millisecond)
	}
	if p.status.Load() != (connection{State: "tailcat_port_error"}) {
		t.Fatal("端口冲突未报告")
	}
	ln.Close()
	for limit := time.Now().Add(2*heartbeat + 2*time.Second); p.client.Load() == initial && time.Now().Before(limit); {
		time.Sleep(20 * time.Millisecond)
	}
	if p.client.Load() == initial || p.status.Load() != (connection{State: "tailcat_waiting"}) {
		t.Fatal("端口释放后未自动重试并重建会话")
	}
}

// 单次慢请求、短时抖动和其他管理员的接管窗口均不能触发误切换。
func TestElection(t *testing.T) {
	now := time.Now()
	var vote election
	vote.reset(now, 2)
	if vote.missed(now.Add(time.Minute)) {
		t.Fatal("单次超时触发接管")
	}
	vote.reset(now, 2)
	if vote.missed(now.Add(2*time.Second)) || vote.missed(now.Add(4*time.Second)) {
		t.Fatal("未等满保护时间")
	}
	vote.reset(now.Add(4*time.Second), 2)
	if vote.missed(now.Add(7*time.Second)) || !vote.missed(now.Add(9*time.Second)) {
		t.Fatal("恢复心跳后应重新计时")
	}
	vote.reset(now, 3)
	if vote.missed(now.Add(4*time.Second)) || vote.missed(now.Add(7*time.Second)) || !vote.missed(now.Add(10*time.Second)) {
		t.Fatal("第二备用未正确错峰")
	}
	vote = election{}
	if vote.missed(now) || vote.missed(now.Add(time.Minute)) {
		t.Fatal("被踢出的管理员不应接管")
	}
}

// 三台设备中只有本机失联时不得立即自选，双机组仍允许唯一的备用接管。
func TestIsolatedBackup(t *testing.T) {
	n := node{lastReport: time.Now(), list: roster{Members: []member{{ID: "leader"}, {ID: "backup"}, {ID: "reader"}}}}
	if n.confirmLoss(t.Context(), "leader") {
		t.Fatal("隔离节点未经确认就接管")
	}
	n.lastReport = time.Now().Add(-memberTTL - time.Second)
	if !n.confirmLoss(t.Context(), "leader") {
		t.Fatal("其他设备全部离线后不能永久阻止接管")
	}
	n.lastReport = time.Now()
	n.list.Members = n.list.Members[:2]
	if !n.confirmLoss(t.Context(), "leader") {
		t.Fatal("双机组没有第三台设备可供确认")
	}
}
