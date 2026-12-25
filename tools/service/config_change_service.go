package service

import (
	"encoding/json"
	"slices"
	"time"

	"github.com/yumenaka/comigo/assets/locale"
	"github.com/yumenaka/comigo/config"
	"github.com/yumenaka/comigo/tools"
	"github.com/yumenaka/comigo/tools/logger"
	"github.com/yumenaka/comigo/tools/scan"
	"github.com/yumenaka/comigo/tools/sse_hub"
)

type ConfigChangeAction struct {
	ReScanStores     bool `json:"reScanStores"`
	ReStartWebServer bool `json:"reStartWebServer"`
	ApplyTailcat     bool `json:"applyTailcat"`
	StartTailscale   bool `json:"startTailscale"`
	StopTailscale    bool `json:"stopTailscale"`
	ReStartTailscale bool `json:"reStartTailscale"`
	UpdateAutoRescan bool `json:"updateAutoRescan"`
}

// BuildConfigChangeAction 比较新旧配置，计算后续需要执行的动作。
func BuildConfigChangeAction(oldConfig config.Config, newConfig *config.Config) (action ConfigChangeAction) {
	action.ReScanStores = !slices.Equal(oldConfig.StoreUrls, newConfig.StoreUrls) ||
		oldConfig.MaxScanDepth != newConfig.MaxScanDepth ||
		!slices.Equal(oldConfig.SupportMediaType, newConfig.SupportMediaType) ||
		!slices.Equal(oldConfig.SupportFileType, newConfig.SupportFileType) ||
		oldConfig.MinImageNum != newConfig.MinImageNum ||
		oldConfig.ZipFileTextEncoding != newConfig.ZipFileTextEncoding ||
		!slices.Equal(oldConfig.ExcludePath, newConfig.ExcludePath)

	action.ReStartWebServer = oldConfig.Port != newConfig.Port ||
		// TLS 参数改变也必须重新建立监听，不能只更新配置对象。
		oldConfig.EnableTLS != newConfig.EnableTLS ||
		oldConfig.AutoTLSCertificate != newConfig.AutoTLSCertificate ||
		oldConfig.CertFile != newConfig.CertFile ||
		oldConfig.KeyFile != newConfig.KeyFile ||
		oldConfig.Username != newConfig.Username ||
		oldConfig.Password != newConfig.Password ||
		oldConfig.Host != newConfig.Host ||
		config.NormalizeBasePath(oldConfig.BasePath) != config.NormalizeBasePath(newConfig.BasePath) ||
		oldConfig.Timeout != newConfig.Timeout ||
		oldConfig.DisableLAN != newConfig.DisableLAN

	nameChanged := oldConfig.DeviceName != newConfig.DeviceName && oldConfig.GetDeviceName() != newConfig.GetDeviceName()
	action.ApplyTailcat = oldConfig.EnableTailcat != newConfig.EnableTailcat ||
		newConfig.EnableTailcat && (oldConfig.TailcatKey != newConfig.TailcatKey ||
			nameChanged || oldConfig.TailcatAdmin != newConfig.TailcatAdmin ||
			!slices.Equal(oldConfig.TailcatPeers, newConfig.TailcatPeers) ||
			oldConfig.TailcatRegion != newConfig.TailcatRegion)
	action.UpdateAutoRescan = oldConfig.AutoRescanIntervalMinutes != newConfig.AutoRescanIntervalMinutes

	if oldConfig.EnableTailscale != newConfig.EnableTailscale && newConfig.EnableTailscale {
		action.StartTailscale = true
	}
	if oldConfig.EnableTailscale != newConfig.EnableTailscale && !newConfig.EnableTailscale {
		action.StopTailscale = true
	}

	if newConfig.EnableTailscale {
		if oldConfig.TailscaleAuthKey != newConfig.TailscaleAuthKey ||
			oldConfig.FunnelTunnel != newConfig.FunnelTunnel ||
			nameChanged ||
			oldConfig.TailscalePort != newConfig.TailscalePort {
			action.ReStartTailscale = true
			action.StartTailscale = false
			action.StopTailscale = false
			logger.Info(locale.GetString("log_tailscale_config_changed_restart"))
		}
	}
	return action
}

// ApplyConfigChange 执行配置变更副作用。
// restartSignal 可为空；为空时将跳过网页服务重启与 tailscale 信号广播。
func ApplyConfigChange(oldConfig config.Config, newConfig *config.Config, restartSignal chan<- string) {
	openBrowserIfNeeded(oldConfig, newConfig)
	action := BuildConfigChangeAction(oldConfig, newConfig)
	logAction(action)

	if restartSignal != nil && action.ReStartWebServer {
		// 端口变更给当前 HTTP 响应留出时间，只延迟已经确定的重启信号。
		if oldConfig.Port != newConfig.Port {
			time.AfterFunc(time.Second, func() { restartSignal <- "restart_web_server" })
		} else {
			restartSignal <- "restart_web_server"
		}
	}
	if restartSignal != nil && action.StartTailscale {
		restartSignal <- "start_tailscale"
	}
	if restartSignal != nil && action.StopTailscale {
		restartSignal <- "stop_tailscale"
	}
	if restartSignal != nil && action.ReStartTailscale {
		restartSignal <- "restart_tailscale"
	}

	if action.ReScanStores {
		StartReScan()
	}
	if action.UpdateAutoRescan {
		config.StartOrStopAutoRescan()
	}
	if newConfig.Debug && !action.ReScanStores && !action.ReStartWebServer && !action.UpdateAutoRescan {
		logger.Info(locale.GetString("log_no_changes_skipped_rescan"))
	}
}

func StartReScan() {
	if err := scan.InitAllStore(config.GetCfg()); err != nil {
		logger.Infof(locale.GetString("log_failed_to_scan_store_path"), err)
		return
	}
	sse_hub.BroadcastUISuggestReload(sse_hub.UISuggestReasonLibraryRescan)
}

func logAction(action ConfigChangeAction) {
	actionString, err := json.Marshal(action)
	if err != nil {
		logger.Infof(locale.GetString("log_server_action")+",", action)
		return
	}
	logger.Infof(locale.GetString("log_server_action_string"), string(actionString))
}

func openBrowserIfNeeded(oldConfig config.Config, newConfig *config.Config) {
	if !oldConfig.OpenBrowser && newConfig.OpenBrowser {
		go tools.OpenBrowserByURL(config.GetLocalBrowserURL())
	}
}
