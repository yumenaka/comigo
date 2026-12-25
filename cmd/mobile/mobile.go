package mobile

import (
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"net/http"
	"os"
	"path/filepath"
	"strings"
	"sync"
	"time"

	"github.com/pelletier/go-toml/v2"
	"github.com/yumenaka/comigo/assets/locale"
	"github.com/yumenaka/comigo/cmd"
	"github.com/yumenaka/comigo/config"
	"github.com/yumenaka/comigo/model"
	"github.com/yumenaka/comigo/routers"
	"github.com/yumenaka/comigo/sqlc"
	"github.com/yumenaka/comigo/store"
	"github.com/yumenaka/comigo/tools/vfs"
)

type StartConfig struct {
	Port                      int      `json:"port"`
	DisableLAN                bool     `json:"disableLAN"`
	EnableUpload              bool     `json:"enableUpload"`
	ReadOnlyMode              bool     `json:"readOnlyMode"`
	EnableDatabase            bool     `json:"enableDatabase"`
	EnablePlugin              bool     `json:"enablePlugin"`
	Debug                     bool     `json:"debug"`
	Language                  string   `json:"language"`
	Username                  string   `json:"username"`
	Password                  string   `json:"password"`
	Host                      string   `json:"host"`
	BasePath                  string   `json:"basePath"`
	CacheDir                  string   `json:"cacheDir"`
	ConfigDir                 string   `json:"configDir"`
	StoreUrls                 []string `json:"storeUrls"`
	AutoRescanIntervalMinutes int      `json:"autoRescanIntervalMinutes"`
	ScanOnStart               bool     `json:"scanOnStart"`
	WaitReadyTimeoutSeconds   int      `json:"waitReadyTimeoutSeconds"`
}

type StartResult struct {
	Success   bool     `json:"success"`
	Running   bool     `json:"running"`
	BaseURL   string   `json:"baseUrl,omitempty"`
	HealthURL string   `json:"healthUrl,omitempty"`
	Port      int      `json:"port,omitempty"`
	StoreUrls []string `json:"storeUrls,omitempty"`
	Error     string   `json:"error,omitempty"`
}

var (
	runtimeMu     sync.Mutex
	lastStartInfo StartResult
)

func defaultStartConfig() StartConfig {
	return StartConfig{
		Port:                    1234,
		DisableLAN:              false,
		EnableUpload:            false,
		ReadOnlyMode:            false,
		EnableDatabase:          false,
		EnablePlugin:            false,
		Debug:                   false,
		Language:                "auto",
		ScanOnStart:             true,
		WaitReadyTimeoutSeconds: 20,
	}
}

// Start 启动嵌入式 Comigo 服务，供 gomobile bind 生成的 Android 包直接调用。
func Start(configJSON string) string {
	runtimeMu.Lock()
	defer runtimeMu.Unlock()

	if lastStartInfo.Running {
		return encodeResult(lastStartInfo)
	}

	cfg := defaultStartConfig()
	if strings.TrimSpace(configJSON) != "" {
		if err := json.Unmarshal([]byte(configJSON), &cfg); err != nil {
			return encodeError(fmt.Errorf("failed to parse mobile config: %w", err))
		}
	}

	if err := configureRuntime(cfg); err != nil {
		return encodeError(err)
	}
	// 每次启动只读本次配置目录，不能继承上一宿主的书签和待迁移索引。
	store.RamStore = &store.StoreInRam{}
	if err := startEmbeddedServer(cfg); err != nil {
		releaseLibrary()
		return encodeError(err)
	}

	lastStartInfo = currentResult(true, "")
	return encodeResult(lastStartInfo)
}

// Stop 停止嵌入式 Comigo 服务。
func Stop() string {
	runtimeMu.Lock()
	defer runtimeMu.Unlock()

	if !lastStartInfo.Running {
		return encodeResult(currentResult(false, ""))
	}

	if err := config.GlobalLibraryScanner.Stop(); err != nil {
		return encodeError(err)
	}
	if err := routers.StopWebServer(); err != nil {
		return encodeError(err)
	}
	releaseLibrary()

	lastStartInfo = currentResult(false, "")
	return encodeResult(lastStartInfo)
}

// releaseLibrary 请求和调度停止后再释放文件和数据库，失败启动也走同一条路径。
func releaseLibrary() {
	vfs.CloseAll()
	if model.IStore == sqlc.DbStore {
		sqlc.CloseDatabase()
	}
	model.IStore = nil
	store.RamStore = &store.StoreInRam{}
}

// GetServerInfo 返回当前嵌入式服务的运行信息。
func GetServerInfo() string {
	runtimeMu.Lock()
	defer runtimeMu.Unlock()
	return encodeResult(currentResult(lastStartInfo.Running, ""))
}

// GetBaseURL 返回 Flutter WebView 应使用的本地地址。
func GetBaseURL() string {
	runtimeMu.Lock()
	defer runtimeMu.Unlock()
	return localBaseURL() + config.PrefixPath("/")
}

// GetPort 返回当前服务端口。
func GetPort() int {
	return config.GetCfg().Port
}

func startEmbeddedServer(startCfg StartConfig) error {
	if err := cmd.LoadMetadata(); err != nil {
		return err
	}
	if err := routers.StartWebServer(); err != nil {
		return err
	}

	cmd.LoadUserPlugins()
	if startCfg.ScanOnStart {
		cmd.ScanStore()
	}

	timeout := time.Duration(startCfg.WaitReadyTimeoutSeconds) * time.Second
	if timeout <= 0 {
		timeout = 20 * time.Second
	}
	if err := waitForReady(timeout); err != nil {
		return errors.Join(err, routers.StopWebServer())
	}
	// 就绪后才启动调度，失败启动不会遗留后台扫描任务。
	config.StartOrStopAutoRescan()
	return nil
}

func configureRuntime(startCfg StartConfig) error {
	config.ResetConfigForRuntime()
	cfg := config.GetCfg()

	if err := prepareConfigDir(strings.TrimSpace(startCfg.ConfigDir)); err != nil {
		return err
	}
	if err := loadConfigFileIfExists(strings.TrimSpace(startCfg.ConfigDir)); err != nil {
		return err
	}

	// 移动端固定由宿主通过 WebView 访问本地 HTTP 服务，不需要桌面专用行为。
	cfg.OpenBrowser = false
	cfg.EnableTailscale = false
	cfg.EnableTLS = false
	cfg.AutoTLSCertificate = false
	cfg.ClearCacheExit = false

	cfg.Port = startCfg.Port
	cfg.DisableLAN = startCfg.DisableLAN
	cfg.EnableUpload = startCfg.EnableUpload
	cfg.ReadOnlyMode = startCfg.ReadOnlyMode
	cfg.EnableDatabase = startCfg.EnableDatabase
	cfg.EnablePlugin = startCfg.EnablePlugin
	cfg.Debug = startCfg.Debug
	cfg.Language = fallbackString(startCfg.Language, cfg.Language)
	cfg.Username = strings.TrimSpace(startCfg.Username)
	cfg.Password = strings.TrimSpace(startCfg.Password)
	cfg.Host = strings.TrimSpace(startCfg.Host)
	cfg.BasePath = config.NormalizeBasePath(startCfg.BasePath)
	cfg.AutoRescanIntervalMinutes = startCfg.AutoRescanIntervalMinutes

	if trimmedCacheDir := strings.TrimSpace(startCfg.CacheDir); trimmedCacheDir != "" {
		cfg.CacheDir = trimmedCacheDir
	}
	if err := config.AutoSetCacheDir(); err != nil {
		return err
	}

	cfg.StoreUrls = []string{}
	for _, storeURL := range startCfg.StoreUrls {
		trimmedStoreURL := strings.TrimSpace(storeURL)
		if trimmedStoreURL == "" {
			continue
		}
		if err := cfg.AddStoreUrl(trimmedStoreURL); err != nil {
			return err
		}
	}

	locale.InitLanguageFromConfig(cfg.Language)
	return nil
}

func prepareConfigDir(configDir string) error {
	if configDir == "" {
		os.Unsetenv("COMIGO_CONFIG_DIR")
		return nil
	}
	if err := os.MkdirAll(configDir, os.ModePerm); err != nil {
		return err
	}
	return os.Setenv("COMIGO_CONFIG_DIR", configDir)
}

func loadConfigFileIfExists(configDir string) error {
	if configDir == "" {
		return nil
	}
	configFilePath := filepath.Join(configDir, "config.toml")
	config.GetCfg().ConfigFile = configFilePath
	if _, err := os.Stat(configFilePath); errors.Is(err, os.ErrNotExist) {
		return nil
	} else if err != nil {
		return err
	}

	content, err := os.ReadFile(configFilePath)
	if err != nil {
		return err
	}
	if len(content) == 0 {
		return nil
	}
	return toml.Unmarshal(content, config.GetCfg())
}

func waitForReady(timeout time.Duration) error {
	healthURL := localBaseURL() + config.PrefixPath("/healthz")
	client := &http.Client{Timeout: 1500 * time.Millisecond}
	deadline := time.Now().Add(timeout)
	var lastErr error

	for time.Now().Before(deadline) {
		response, err := client.Get(healthURL)
		if err == nil {
			_, _ = io.Copy(io.Discard, response.Body)
			_ = response.Body.Close()
			if response.StatusCode == http.StatusOK {
				return nil
			}
			lastErr = fmt.Errorf("unexpected health status: %d", response.StatusCode)
		} else {
			lastErr = err
		}
		time.Sleep(200 * time.Millisecond)
	}

	if lastErr == nil {
		lastErr = errors.New("health check timed out")
	}
	return fmt.Errorf("comigo embedded server not ready: %w", lastErr)
}

func currentResult(running bool, errMessage string) StartResult {
	return StartResult{
		Success:   errMessage == "",
		Running:   running,
		BaseURL:   localBaseURL() + config.PrefixPath("/"),
		HealthURL: localBaseURL() + config.PrefixPath("/healthz"),
		Port:      config.GetCfg().Port,
		StoreUrls: append([]string(nil), config.GetCfg().StoreUrls...),
		Error:     errMessage,
	}
}

func localBaseURL() string {
	return fmt.Sprintf("http://127.0.0.1:%d", config.GetCfg().Port)
}

func encodeResult(result StartResult) string {
	bytes, err := json.Marshal(result)
	if err != nil {
		return `{"success":false,"running":false,"error":"failed to marshal mobile result"}`
	}
	return string(bytes)
}

func encodeError(err error) string {
	lastStartInfo = currentResult(false, err.Error())
	return encodeResult(lastStartInfo)
}

func fallbackString(value, fallback string) string {
	if strings.TrimSpace(value) == "" {
		return fallback
	}
	return strings.TrimSpace(value)
}
