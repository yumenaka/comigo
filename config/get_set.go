package config

import (
	"os"
	"path/filepath"
	"slices"

	"github.com/jxskiss/base62"
	"github.com/yumenaka/comigo/assets/locale"
	"github.com/yumenaka/comigo/tools"
	"github.com/yumenaka/comigo/tools/logger"
)

// GetCfg 返回只读配置快照；只有服务启动前的参数绑定可直接修改。
func GetCfg() *Config { return currentConfig.Load() }

// CopyCfg 连同切片复制，候选配置不能修改已发布快照的底层数组。
func CopyCfg() Config {
	c := *GetCfg()
	c.BuildInPluginList = slices.Clone(c.BuildInPluginList)
	c.UserPluginList = slices.Clone(c.UserPluginList)
	c.EnabledPluginList = slices.Clone(c.EnabledPluginList)
	c.CustomPlugins = slices.Clone(c.CustomPlugins)
	c.ExcludePath = slices.Clone(c.ExcludePath)
	c.TailcatBlocked = slices.Clone(c.TailcatBlocked)
	c.TailcatPeers = slices.Clone(c.TailcatPeers)
	c.StoreUrls = slices.Clone(c.StoreUrls)
	c.SupportFileType = slices.Clone(c.SupportFileType)
	c.SupportMediaType = slices.Clone(c.SupportMediaType)
	return c
}

// ChangeConfig 串行更新副本，持久化失败时不发布，也不执行调用方的副作用。
func ChangeConfig(persist bool, edit func(*Config) error) (Config, error) {
	ConfigFileLock.Lock()
	defer ConfigFileLock.Unlock()
	old := CopyCfg()
	next := CopyCfg()
	if err := edit(&next); err != nil {
		return old, err
	}
	if persist {
		if err := writeConfig(&next); err != nil {
			return old, err
		}
	}
	currentConfig.Store(&next)
	return old, nil
}

// ReplaceConfig 用于运行时重载与回滚；已有请求继续使用原快照。
func ReplaceConfig(value Config) {
	_, _ = ChangeConfig(false, func(next *Config) error { *next = value; return nil })
}

// GetConfigDir 获取配置文件所在目录
// 优先级：1. 用户指定的配置文件路径 2. COMIGO_CONFIG_DIR 环境变量 3. 用户主目录 4. 临时目录
func GetConfigDir() (dir string, err error) {
	// 如果用户显式指定配置文件，则以该文件所在目录作为配置目录。
	// 配置文件可能尚未创建，不能因此回退到用户主目录。
	if GetCfg().ConfigFile != "" {
		configDir := filepath.Dir(GetCfg().ConfigFile)
		err = os.MkdirAll(configDir, os.ModePerm)
		if err != nil {
			logger.Infof(locale.GetString("log_failed_to_create_config_dir"), err)
			return "", err
		}
		return configDir, nil
	}

	// 检查 COMIGO_CONFIG_DIR 环境变量（适用于 Docker 等容器环境）
	if envConfigDir := os.Getenv("COMIGO_CONFIG_DIR"); envConfigDir != "" {
		// 创建目录（如果不存在）
		err = os.MkdirAll(envConfigDir, os.ModePerm)
		if err != nil {
			logger.Infof(locale.GetString("log_failed_to_create_config_dir"), err)
			return "", err
		}
		return envConfigDir, nil
	}

	// 获取用户主目录
	home, err := os.UserHomeDir()
	if err != nil {
		// 如果获取Home失败，使用临时目录
		// 不过该目录既不能保证存在，也不能保证具有可访问权限
		tempDir := os.TempDir()
		if tools.PathExists(tempDir) {
			configDir := filepath.Join(tempDir, "comigo")
			// 创建目录（如果不存在）
			err = os.MkdirAll(configDir, os.ModePerm)
			if err != nil {
				logger.Infof(locale.GetString("log_failed_to_create_temp_config_dir"), err)
				return "", err
			}
			return configDir, nil
		}
	}
	configDir := filepath.Join(home, ".config", "comigo")
	// 创建目录（如果不存在）
	err = os.MkdirAll(configDir, os.ModePerm)
	if err != nil {
		logger.Infof(locale.GetString("log_failed_to_create_config_dir"), err)
		return "", err
	}
	return configDir, nil
}

// AutoSetCacheDir 创建指定缓存目录，失败时明确报告而不静默切换路径。
func AutoSetCacheDir() error { return GetCfg().InitCacheDir() }

// InitCacheDir 校验并创建当前配置的缓存目录，错误不回退到其他目录。
func (c *Config) InitCacheDir() error {
	if c.CacheDir == "" {
		c.CacheDir = filepath.Join(os.TempDir(), "comigo_cache")
	}
	if err := os.MkdirAll(c.CacheDir, os.ModePerm); err != nil {
		return err
	}
	logger.Infof("%s", locale.GetString("temp_folder_path")+c.CacheDir)
	return nil
}

// GetJwtSigningKey JWT令牌签名key，目前是用户名+密码(如果两者都设置了的话)
func GetJwtSigningKey() string { return GetCfg().JwtSigningKey() }

// JwtSigningKey 绑定同一份认证快照，防止校验旧密码后用新密码签发令牌。
func (cfg *Config) JwtSigningKey() string {
	if cfg.HasPasswordLoginConfigured() {
		return cfg.Username + cfg.Password
	}
	// 取值函数供状态轮询调用；匿名模式使用稳定签名 key，不重复记录提示。
	tempStr := cfg.Username + cfg.Password + GetVersion()
	for _, store := range cfg.StoreUrls {
		tempStr += store
	}
	return base62.EncodeToString([]byte(tools.Md5string(tools.Md5string(tempStr))))
}

func SetPort(port int) {
	if port < 0 || port > 65535 {
		logger.Infof(locale.GetString("log_invalid_port_number"), port)
		port = 1234
	}
	_, _ = ChangeConfig(false, func(c *Config) error { c.Port = port; return nil })
}
