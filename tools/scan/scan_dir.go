package scan

import (
	"net/url"

	"github.com/yumenaka/comigo/assets/locale"
	"github.com/yumenaka/comigo/model"
	"github.com/yumenaka/comigo/tools/logger"
	"github.com/yumenaka/comigo/tools/vfs"
)

// appendDirBooks 本地和远端均复用遍历时收集的文件，根目录和一级目录的书架深度都是零。
func appendDirBooks(books *[]*model.Book, fs vfs.FileSystem, node DirNode, root string, level int, previous map[string]*model.Book, ids *model.BookIDIndex) {
	if limit := cfg.GetMaxScanDepth(); limit >= 0 && level > limit {
		return
	}
	if len(node.Files) > 0 {
		info, err := fs.Stat(node.Path)
		if err != nil {
			logger.Infof(locale.GetString("log_failed_to_get_file_info_scan"), node.Path, err)
		} else if old := previous[node.Path]; !unchangedBook(old, info.Size(), info.ModTime()) || old.PageCount != len(node.Files) {
			b, err := ids.NewBook(node.Path, info.ModTime(), info.Size(), root, max(0, level-1), model.TypeDir)
			if err != nil {
				logger.Infof(locale.GetString("log_skip_to_scan_directory"), node.Path, err)
			} else {
				if fs.IsRemote() {
					b.IsRemote = true
					b.RemoteURL = root
				}
				b.PageInfos = node.Files
				for i := range b.PageInfos {
					page := &b.PageInfos[i]
					page.PageNum = i + 1
					page.Url = "/api/get-file?id=" + b.BookID + "&filename=" + url.QueryEscape(page.Name)
				}
				b.SortPages("default")
				b.Cover = b.ResolveCover()
				*books = append(*books, b)
			}
		}
	}
	for _, child := range node.SubDirs {
		appendDirBooks(books, fs, child, root, level+1, previous, ids)
	}
}
