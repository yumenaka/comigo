package comigo_remote

import (
	"context"
	"encoding/json"
	"errors"
	"net/http"
	"net/http/httptest"
	"strings"
	"sync/atomic"
	"testing"
	"time"

	"github.com/yumenaka/comigo/config"
)

// 验证远端版本读取优先使用服务信息中的版本字段。
func TestGetServerVersionUsesVersionField(t *testing.T) {
	server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.URL.Path != "/api/server" {
			http.NotFound(w, r)
			return
		}
		_, _ = w.Write([]byte(`{"Version":"v1.2.36"}`))
	}))
	defer server.Close()

	client, err := NewClient(server.URL, 5)
	if err != nil {
		t.Fatalf("NewClient: %v", err)
	}
	got, err := client.GetServerVersion()
	if err != nil {
		t.Fatalf("GetServerVersion: %v", err)
	}
	if got != "v1.2.36" {
		t.Fatalf("version = %q, want v1.2.36", got)
	}
}

// TestGetTopShelfRequiresSupportedVersion 旧版及无效版本在请求书架前被拒绝，不兼容旧版数据。
func TestGetTopShelfRequiresSupportedVersion(t *testing.T) {
	for _, version := range []string{"", "invalid", "v1.3.9", "v1.4.0-rc.1", config.GetMinSupportedVersion(), "v99.0.0"} {
		t.Run(version, func(t *testing.T) {
			shelfRequested := false
			server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
				switch r.URL.Path {
				case "/api/server":
					_ = json.NewEncoder(w).Encode(map[string]string{"Version": version})
				case "/api/top-shelf":
					shelfRequested = true
					_, _ = w.Write([]byte(`[]`))
				default:
					http.NotFound(w, r)
				}
			}))
			defer server.Close()
			client, err := NewClient(server.URL, 5)
			if err != nil {
				t.Fatal(err)
			}
			_, err = client.GetTopShelf("default")
			if config.SupportsBookVersion(version) {
				if err != nil || !shelfRequested {
					t.Fatalf("supported remote rejected: %v", err)
				}
			} else {
				var versionErr *UnsupportedVersionError
				if !errors.As(err, &versionErr) || shelfRequested {
					t.Fatalf("unsupported remote accessed: requested=%v err=%v", shelfRequested, err)
				}
			}
		})
	}
}

// 验证会话复用、单次重试以及流式连接随请求取消。
func TestSessionAndCancellation(t *testing.T) {
	var logins, gets atomic.Int32
	stopped := make(chan struct{})
	server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		switch r.URL.Path {
		case "/api/login":
			logins.Add(1)
			http.SetCookie(w, &http.Cookie{Name: "auth", Value: "ok", Path: "/"})
		case "/stream":
			w.(http.Flusher).Flush()
			<-r.Context().Done()
			close(stopped)
		default:
			if _, err := r.Cookie("auth"); err != nil {
				t.Error(err)
			}
			if gets.Add(1) == 11 || r.URL.Path == "/denied" {
				w.WriteHeader(401)
			}
		}
	}))
	defer server.Close()
	client, err := NewClient(strings.Replace(server.URL, "://", "://reader:pw@", 1), 5)
	if err != nil {
		t.Fatal(err)
	}
	for range 10 {
		if _, _, err := client.GetBytes("/book", nil); err != nil {
			t.Fatal(err)
		}
	}
	if logins.Load() != 1 || gets.Load() != 10 {
		t.Fatal(logins.Load(), gets.Load())
	}
	if _, _, err := client.GetBytes("/book", nil); err != nil || logins.Load() != 2 || gets.Load() != 12 {
		t.Fatal(err, logins.Load(), gets.Load())
	}
	if _, _, err := client.GetBytes("/denied", nil); err == nil || gets.Load() != 14 {
		t.Fatal("401 重试次数异常")
	}
	ctx, cancel := context.WithCancel(t.Context())
	defer cancel()
	resp, err := client.GetResponse(ctx, "/stream", nil, nil)
	if err != nil {
		t.Fatal(err)
	}
	defer resp.Body.Close()
	cancel()
	select {
	case <-stopped:
	case <-time.After(2 * time.Second):
		t.Fatal("上游未停止")
	}
}
