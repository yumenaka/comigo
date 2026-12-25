package scan

import (
	"github.com/yumenaka/comigo/assets/locale"
	"github.com/yumenaka/comigo/tools/file"
	"github.com/yumenaka/comigo/tools/logger"
	"github.com/yumenaka/comigo/tools/vfs"
	"os"
)

// downloadToCache 下载远程文件到本地缓存目录（仅用于 PDF 等需要随机访问的文件）
// 返回本地缓存文件路径
func downloadToCache(fs vfs.FileSystem, remotePath string, bookID string) (string, error) {
	localPath := file.RemoteBookCachePath(bookID, remotePath)
	// 检查缓存是否已存在
	if info, err := os.Stat(localPath); err == nil {
		// 获取远程文件信息
		remoteInfo, remoteErr := fs.Stat(remotePath)
		if remoteErr == nil {
			// 如果本地缓存文件的修改时间不早于远程文件，直接使用缓存
			if !info.ModTime().Before(remoteInfo.ModTime()) {
				logger.Infof(locale.GetString("log_using_cached_file"), localPath)
				return localPath, nil
			}
		}
	}

	// 下载文件
	logger.Infof(locale.GetString("log_remote_file_download_to_cache"), remotePath, localPath)
	return file.DownloadRemoteBook(fs, remotePath, localPath)
}
