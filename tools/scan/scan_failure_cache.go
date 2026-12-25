package scan

import (
	"encoding/json"
	"errors"
	"os"
	"path/filepath"
	"strconv"
	"strings"
	"time"

	"github.com/yumenaka/comigo/assets/locale"
	"github.com/yumenaka/comigo/config"
	"github.com/yumenaka/comigo/model"
	"github.com/yumenaka/comigo/tools"
	"github.com/yumenaka/comigo/tools/logger"
)

const scanFailureCacheFileName = "scan_failures.json"

// scanFailures 生命周期限于一次持有 scanMutex 的扫描，读取失败时禁止覆盖已有记录。
type scanFailures struct {
	records scanFailureCache
	dirty   bool
}

// readFailures 一次读取本轮所有压缩包的失败记录。
func readFailures() *scanFailures {
	records, err := loadScanFailureCache()
	if err != nil {
		logger.Infof(locale.GetString("log_scan_failure_cache_load_failed"), err)
		return &scanFailures{}
	}
	return &scanFailures{records: records}
}

// flush 即使扫描提前结束，也保存已确认的变化。
func (f *scanFailures) flush() {
	if f.dirty {
		if err := saveScanFailureCache(f.records); err != nil {
			logger.Infof(locale.GetString("log_scan_failure_cache_save_failed"), err)
		}
	}
}

// ScanFailureRecord 与数据库共用扫描失败记录结构。
type ScanFailureRecord = model.ScanFailureRecord
type scanFailureCache = map[string]ScanFailureRecord

// 数据库实现负责失败记录持久化；JS 和内存模式无需依赖 SQL 驱动。
type scanFailureStore interface {
	LoadScanFailures() (map[string]model.ScanFailureRecord, error)
	SaveScanFailures(map[string]model.ScanFailureRecord) error
}

func isArchiveScanFailureTarget(filePath string) bool {
	switch model.GetBookTypeByFilename(filePath) {
	case model.TypeZip, model.TypeCbz, model.TypeRar, model.TypeCbr, model.TypeTar, model.TypeEpub:
		return true
	default:
		return false
	}
}

func scanFailureRecordKey(storeURL, filePath string, isRemote bool) string {
	return tools.Md5string(storeURL + "\x00" + filePath + "\x00" + strconv.FormatBool(isRemote))
}

func scanFailureCachePath() (string, error) {
	configDir, err := config.GetConfigDir()
	if err != nil {
		return "", err
	}
	return filepath.Join(configDir, "metadata", scanFailureCacheFileName), nil
}

func loadScanFailureCache() (scanFailureCache, error) {
	if config.GetCfg().EnableDatabase {
		db, ok := model.IStore.(scanFailureStore)
		if !ok {
			return nil, errors.New("database scan failure store is not initialized")
		}
		return db.LoadScanFailures()
	}

	cachePath, err := scanFailureCachePath()
	if err != nil {
		return nil, err
	}
	data, err := os.ReadFile(cachePath)
	if os.IsNotExist(err) {
		return scanFailureCache{}, nil
	}
	if err != nil {
		return nil, err
	}
	var cache scanFailureCache
	if err := json.Unmarshal(data, &cache); err != nil {
		return nil, err
	}
	if cache == nil {
		cache = scanFailureCache{}
	}
	return cache, nil
}

func saveScanFailureCache(cache scanFailureCache) error {
	if config.GetCfg().EnableDatabase {
		db, ok := model.IStore.(scanFailureStore)
		if !ok {
			return errors.New("database scan failure store is not initialized")
		}
		return db.SaveScanFailures(cache)
	}

	cachePath, err := scanFailureCachePath()
	if err != nil {
		return err
	}
	if err := os.MkdirAll(filepath.Dir(cachePath), 0o755); err != nil {
		return err
	}
	data, err := json.MarshalIndent(cache, "", "  ")
	if err != nil {
		return err
	}
	return os.WriteFile(cachePath, data, 0o644)
}

// skip 文件指纹和版本均未变化才跳过。
func (f *scanFailures) skip(storeURL, filePath string, size int64, modTime time.Time, isRemote bool) bool {
	if len(f.records) == 0 || !isArchiveScanFailureTarget(filePath) {
		return false
	}
	record, ok := f.records[scanFailureRecordKey(storeURL, filePath, isRemote)]
	if !ok {
		return false
	}

	if shouldRetryFailedArchiveByVersion(record.CreatedByVersion, config.GetVersion()) ||
		record.FileSize != size ||
		record.ModifiedUnixNano != modTime.UnixNano() {
		logger.Infof(locale.GetString("log_scan_failure_cache_retry"), filePath)
		return false
	}

	logger.Infof(locale.GetString("log_scan_failure_cache_skip"), filePath, record.Error)
	return true
}

// shouldRetryFailedArchiveByVersion 判断旧版本失败缓存是否需要在当前版本重试。
// 同一主/次版本下，小幅 patch 升级继续沿用失败缓存；patch 跨度超过 10 才重新尝试。
func shouldRetryFailedArchiveByVersion(recordVersion, currentVersion string) bool {
	if recordVersion == currentVersion {
		return false
	}
	recordMajor, recordMinor, recordPatch, okRecord := parseSemanticVersion(recordVersion)
	currentMajor, currentMinor, currentPatch, okCurrent := parseSemanticVersion(currentVersion)
	if !okRecord || !okCurrent {
		return true
	}
	if recordMajor != currentMajor || recordMinor != currentMinor {
		return true
	}
	return currentPatch-recordPatch > 10 || currentPatch < recordPatch
}

// parseSemanticVersion 解析项目使用的 vX.Y.Z 版本号，只关心前三段数字。
func parseSemanticVersion(version string) (major int, minor int, patch int, ok bool) {
	version = strings.TrimPrefix(strings.TrimSpace(version), "v")
	parts := strings.Split(version, ".")
	if len(parts) != 3 {
		return 0, 0, 0, false
	}
	values := make([]int, 3)
	for i, part := range parts {
		value, err := strconv.Atoi(part)
		if err != nil {
			return 0, 0, 0, false
		}
		values[i] = value
	}
	return values[0], values[1], values[2], true
}

// record 记录无法解析的归档，读取失败的缓存不允许写回。
func (f *scanFailures) record(storeURL, filePath string, size int64, modTime time.Time, isRemote bool, scanErr error) {
	if f.records == nil || !isArchiveScanFailureTarget(filePath) {
		return
	}
	f.dirty = true
	f.records[scanFailureRecordKey(storeURL, filePath, isRemote)] = ScanFailureRecord{
		StoreURL:         storeURL,
		FilePath:         filePath,
		FileSize:         size,
		ModifiedUnixNano: modTime.UnixNano(),
		CreatedByVersion: config.GetVersion(),
		FailedAt:         time.Now(),
		Error:            scanErr.Error(),
		IsRemote:         isRemote,
	}

	logger.Infof(locale.GetString("log_scan_failure_cache_recorded"), filePath, scanErr)
}

// clear 已成功解析时清除旧的失败记录。
func (f *scanFailures) clear(storeURL, filePath string, isRemote bool) {
	if len(f.records) == 0 {
		return
	}
	key := scanFailureRecordKey(storeURL, filePath, isRemote)
	if _, ok := f.records[key]; ok {
		delete(f.records, key)
		f.dirty = true
	}
}
