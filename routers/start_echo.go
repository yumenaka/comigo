package routers

import (
	"context"
	"crypto/tls"
	"errors"
	"fmt"
	"net"
	"net/http"
	"path"
	"strconv"
	"sync"
	"time"

	"github.com/labstack/echo/v4"
	"github.com/yumenaka/comigo/assets/locale"
	"github.com/yumenaka/comigo/config"
	"github.com/yumenaka/comigo/routers/websocket"
	"github.com/yumenaka/comigo/tools/logger"
	"github.com/yumenaka/comigo/tools/sse_hub"
	"github.com/yumenaka/comigo/tools/tailcat_plugin"
	"github.com/yumenaka/comigo/tools/tailscale_plugin"
	"golang.org/x/crypto/acme"
	"golang.org/x/crypto/acme/autocert"
)

// autoTLSNextProtos 返回自动 TLS 模式需要声明的 ALPN 协议。
// 需要同时保留 ACME 的 tls-alpn-01，以及常规 HTTPS 使用的 h2 / http/1.1，
// 否则普通浏览器或 curl 在 TLS 握手阶段会收到 "no application protocol"。
func autoTLSNextProtos() []string {
	return []string{acme.ALPNProto, "h2", "http/1.1"}
}

type webServeMode int

const (
	webServeHTTP webServeMode = iota
	webServeCustomTLS
	webServeAutoTLS
	readHeaderTimeout = 10 * time.Second
	idleTimeout       = 2 * time.Minute
)

// StartEcho 启动网页服务
func StartEcho(e *echo.Echo) error {
	logger.Infof(locale.GetString("log_starting_server_on_port"), config.GetCfg().Port)
	server, serveMode, err := buildHTTPServer(e)
	if err != nil {
		return err
	}
	config.Server = server
	listener, err := net.Listen("tcp", config.Server.Addr)
	if err != nil {
		return err
	}
	config.SetPort(listener.Addr().(*net.TCPAddr).Port)
	// 在 goroutine 中初始化 HTTP 服务器，这样它就不会阻塞关闭处理。
	go serveHTTPServer(listener, config.Server, serveMode)
	tailcat_plugin.Apply(e)
	return nil
}

func buildHTTPServer(e *echo.Echo) (*http.Server, webServeMode, error) {
	if err := SetAutoTLS(e); err != nil {
		return nil, webServeHTTP, err
	}
	if config.GetCfg().AutoTLSCertificate {
		return buildAutoTLSServer(e)
	}
	serveMode := webServeHTTP
	if err := config.GetCfg().ValidateTLS(); err != nil {
		return nil, webServeHTTP, err
	}
	var tlsConfig *tls.Config
	if config.GetCfg().EnableTLS {
		cert, err := tls.LoadX509KeyPair(config.GetCfg().CertFile, config.GetCfg().KeyFile)
		if err != nil {
			return nil, webServeHTTP, err
		}
		tlsConfig = &tls.Config{Certificates: []tls.Certificate{cert}}
		serveMode = webServeCustomTLS
	}
	return &http.Server{
		TLSConfig:         tlsConfig,
		Addr:              webServerAddr(),
		Handler:           e, // echo.Echo 实现了 http.Handler 接口
		ReadHeaderTimeout: readHeaderTimeout,
		IdleTimeout:       idleTimeout,
	}, serveMode, nil
}

func webServerAddr() string {
	return net.JoinHostPort(config.GetListenHost(), strconv.Itoa(config.GetCfg().Port))
}

func buildAutoTLSServer(e *echo.Echo) (*http.Server, webServeMode, error) {
	configDir, err := config.GetConfigDir()
	if err != nil {
		logger.Errorf(locale.GetString("err_failed_to_get_config_dir"), err)
		return nil, webServeHTTP, err
	}
	autoTLSManager := autocert.Manager{
		Prompt: autocert.AcceptTOS,
		// 缓存证书，避免触发 Let's Encrypt 频率限制。
		Cache:      autocert.DirCache(path.Join(configDir, "autotls_cache")),
		HostPolicy: autocert.HostWhitelist(config.GetCfg().Host),
	}
	logger.Infof(locale.GetString("log_auto_tls_enabled_for_domain"), config.GetCfg().Host)
	return &http.Server{
		Addr:              net.JoinHostPort(config.GetListenHost(), "443"),
		Handler:           e,
		ReadHeaderTimeout: readHeaderTimeout,
		IdleTimeout:       idleTimeout,
		TLSConfig: &tls.Config{
			GetCertificate: autoTLSManager.GetCertificate,
			NextProtos:     autoTLSNextProtos(),
		},
	}, webServeAutoTLS, nil
}

func serveHTTPServer(listener net.Listener, server *http.Server, serveMode webServeMode) {
	switch serveMode {
	case webServeCustomTLS:
		logger.Infof(locale.GetString("log_custom_tls_cert"), config.GetCfg().CertFile, config.GetCfg().KeyFile)
		// 复用预载证书，同时由标准库完成 HTTP/2 与 ALPN 配置。
		logServeError(server.ServeTLS(listener, "", ""))
	case webServeAutoTLS:
		tlsListener := tls.NewListener(listener, server.TLSConfig)
		logServeError(server.Serve(tlsListener))
	default:
		logServeError(server.Serve(listener))
	}
}

func logServeError(err error) {
	if err != nil && !errors.Is(err, http.ErrServerClosed) {
		logger.Errorf("listen: %s", err)
	}
}

// StopWebServer 停止当前的HTTP服务器
func StopWebServer() error {
	config.Mutex.Lock()
	defer config.Mutex.Unlock()
	if config.Server == nil {
		return nil
	}
	// 主动关闭所有 SSE 客户端，避免优雅关闭时被长连接阻塞
	sse_hub.MessageHub.CloseAll()
	// 主动关闭所有 WebSocket 客户端，阅读页打开时也能快速退出
	websocket.CloseAll()
	tailcat_plugin.Apply(nil)
	// 停止 Tailscale HTTP 服务器（如启用）
	err := tailscale_plugin.StopTailscale()
	if err != nil {
		logger.Errorf(locale.GetString("err_error_stopping_tailscale_server"), err)
	}
	// 关闭服务器（deadline 5秒）
	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()
	// Shutdown:一旦把服务器关机，就不能重复使用。将来的呼叫将返回”ErrServerClosed“。
	if err := config.Server.Shutdown(ctx); err != nil {
		// 超时或其他错误时回退到强制关闭，避免整个进程退出
		if closeErr := config.Server.Close(); closeErr != nil {
			return closeErr
		}
	}
	// 需要重新初始化服务器。也就是调用InitEcho()
	config.Server = nil
	return nil
}

var restartMutex sync.Mutex

// RestartWebServer 停止当前服务器并重新启动，失败时返回错误，由调用方决定如何处理。
func RestartWebServer() error {
	// CLI 广播与 REST 请求共用同一重启锁，避免竞争监听端口。
	restartMutex.Lock()
	defer restartMutex.Unlock()
	if err := StopWebServer(); err != nil {
		return fmt.Errorf("%s: %w", locale.GetString("err_server_shutdown_failed"), err)
	}
	logger.Infof(locale.GetString("log_server_shutdown_successfully"), config.GetCfg().Port)
	// 重新初始化web服务器
	InitEcho()
	// 重新启动web服务器
	if err := StartEcho(engine); err != nil {
		return fmt.Errorf("%s: %w", locale.GetString("err_server_start_failed"), err)
	}
	return nil
}
