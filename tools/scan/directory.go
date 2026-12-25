package scan

import (
	"path"

	"github.com/yumenaka/comigo/assets/locale"
	"github.com/yumenaka/comigo/model"
	"github.com/yumenaka/comigo/tools/logger"
	"github.com/yumenaka/comigo/tools/vfs"
)

// DirNode 表示目录树节点，用于表示文件系统中的目录结构。
type DirNode struct {
	Name    string           `json:"name"`
	Path    string           `json:"path"`
	SubDirs []DirNode        `json:"sub_dirs"` // 子目录列表
	Files   []model.PageInfo `json:"files"`    // 本目录下的图片文件列表
}

// HandleDirectoryVFS 使用 VFS 扫描目录（支持远程文件系统）
func HandleDirectoryVFS(fs vfs.FileSystem, currentPath string, depth int) (DirNode, []model.PageInfo, error) {
	node := DirNode{
		Name: path.Base(currentPath), // 使用 path.Base 处理 URL 风格路径
		Path: currentPath,
	}

	var foundFiles []model.PageInfo

	// 如果超过最大深度限制，直接返回空节点
	if cfg.GetMaxScanDepth() >= 0 && depth > cfg.GetMaxScanDepth() {
		return node, foundFiles, nil
	}

	entries, err := fs.ReadDir(currentPath)
	if err != nil {
		return node, foundFiles, err
	}

	for _, entry := range entries {
		name := entry.Name()
		fullPath := fs.JoinPath(currentPath, name)

		if entry.IsDir() {
			// 检查是否在忽略列表
			if IsSkipDir(name) {
				continue
			}
			// 递归扫描子目录
			subNode, subFiles, subErr := HandleDirectoryVFS(fs, fullPath, depth+1)
			if subErr != nil {
				// 忽略单个子目录出错，继续扫描其他目录
				logger.Infof(locale.GetString("log_scan_subdirectory_error"), subErr)
				continue
			}
			node.SubDirs = append(node.SubDirs, subNode)
			// 合并子目录扫描结果
			foundFiles = append(foundFiles, subFiles...)
		} else {
			// 文件：检查扩展名是否为支持的格式
			media, standalone := IsSupportMedia(name), IsSupportFile(name)
			if !media && !standalone {
				continue
			}
			// 获取文件信息
			info, err := entry.Info()
			if err != nil {
				logger.Infof(locale.GetString("log_get_file_info_failed"), err)
				continue
			}
			// 图片只进入本目录的页列表，避免在每级父目录重复复制全部图片。
			file := model.PageInfo{Name: name, Path: fullPath, Size: info.Size(), ModTime: info.ModTime()}
			if media {
				node.Files = append(node.Files, file)
			}
			if standalone {
				foundFiles = append(foundFiles, file)
			}
		}
	}
	return node, foundFiles, nil
}
