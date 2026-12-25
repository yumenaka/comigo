package store

import (
	"os"
	"path/filepath"
	"strings"
	"sync"

	"github.com/yumenaka/comigo/config"
	"github.com/yumenaka/comigo/model"
	"github.com/yumenaka/comigo/tools"
	"github.com/yumenaka/comigo/tools/vfs"
)

// StoreInfo 书库基本信息
type StoreInfo struct {
	BackendURL  string // 本地书库文件夹路径，或远程书库URL
	Name        string
	Description string
}

// Store 对应某个扫描路径的子书库，目前只支持本地书库
type Store struct {
	StoreInfo
	BookMap sync.Map // 拥有的书籍,key是BookID,存储 *Book 与 *BooksGroup
}

// GenerateBookGroup 分析书库中已有书籍的路径，生成书籍组信息
func (store *Store) GenerateBookGroup(ids *model.BookIDIndex) error {
	if tools.DetectStoreURL(store.BackendURL).Type == tools.StoreBackendComigo {
		// Comigo 远程书库直接使用远端返回的书组拓扑，避免本地按路径再生成一份重复书组。
		return nil
	}
	isRemote := tools.IsRemoteStoreURL(store.BackendURL)
	// 重建时复用旧书组 ID 和阅读状态，数据库不必先删除旧记录。
	previousGroups := make(map[string]*model.Book)
	depthBooksMap := make(map[int][]*model.Book)
	maxDepth := 0
	for _, value := range store.BookMap.Range {
		b := value.(*model.Book)
		if b.Type == model.TypeBooksGroup && b.RemoteBookID == "" {
			previousGroups[b.BookPath] = b
			continue
		}
		if b.Depth > maxDepth {
			maxDepth = b.Depth
		}
		depthBooksMap[b.Depth] = append(depthBooksMap[b.Depth], b)
	}
	// 从最深一层向根目录归并，深度 0 的书籍无需额外分组。
	var groups []*model.Book
	for depth := maxDepth; depth > 0; depth-- {
		parentTempMap := make(map[string][]*model.Book)
		// //遍历depth等于i的所有book
		for _, b := range depthBooksMap[depth] {
			// 计算父目录路径：
			// - 文件型书籍：BookPath 是文件路径，父目录为 Dir(BookPath)
			// - 目录型书籍/书组：BookPath 是目录路径，先去掉结尾分隔符再取父目录
			parentPath := b.BookPath
			if b.Type == model.TypeDir || b.Type == model.TypeBooksGroup {
				parentPath = strings.TrimRight(parentPath, "/\\")
			}
			// 判断是否为远程路径
			if b.IsRemote {
				// 远程路径：使用字符串操作计算父目录
				parentPath = strings.TrimRight(parentPath, "/\\")
				lastSlash := strings.LastIndexAny(parentPath, "/\\")
				if lastSlash >= 0 {
					parentPath = parentPath[:lastSlash]
				} else {
					// 已经是根目录，使用书库根路径
					parentPath = b.RemoteURL
				}
			} else {
				// 本地路径：使用 filepath.Dir
				parentPath = filepath.Dir(parentPath)
			}
			parentTempMap[parentPath] = append(parentTempMap[parentPath], b)
		}
		// 循环parentMap，把有相同parent的书创建为一个书组
		for parentPath, sameParentBookList := range parentTempMap {
			// 部分子目录离线时仍可重建其余书组，时间优先沿用旧组，再取最新子书。
			newBookGroup := previousGroups[parentPath]
			modTime := sameParentBookList[0].Modified
			if newBookGroup != nil {
				modTime = newBookGroup.Modified
			} else {
				for _, child := range sameParentBookList[1:] {
					if child.Modified.After(modTime) {
						modTime = child.Modified
					}
				}
			}
			if isRemote {
				options := vfs.DefaultOptions()
				options.Timeout = 10
				if fs, err := vfs.GetOrCreate(store.BackendURL, options); err == nil {
					if info, err := fs.Stat(parentPath); err == nil {
						modTime = info.ModTime()
					}
				}
			} else if info, err := os.Stat(parentPath); err == nil {
				modTime = info.ModTime()
			}
			if newBookGroup != nil && config.SupportsBookVersion(newBookGroup.CreatedByVersion) {
				newBookGroup = newBookGroup.CloneForView()
				newBookGroup.Modified = modTime
				newBookGroup.Depth = depth - 1
				newBookGroup.ChildBooksID = nil
			} else {
				var err error
				newBookGroup, err = ids.NewBook(parentPath, modTime, 0, store.BackendURL, depth-1, model.TypeBooksGroup)
				if err != nil {
					return err
				}
			}

			if sameParentBookList[0].IsRemote {
				// 远程书组由本地扫描生成，必须继承子书的远端定位信息，阅读链接才会带 remote_store。
				firstBook := sameParentBookList[0]
				newBookGroup.IsRemote = true
				newBookGroup.RemoteURL = firstBook.RemoteURL
				newBookGroup.RemoteStoreKey = firstBook.RemoteStoreKey
				newBookGroup.RemoteShelfKey = firstBook.RemoteShelfKey
				newBookGroup.RemoteShelfName = firstBook.RemoteShelfName
			}
			// 书名设置为目录名（更符合“文件夹/书组”语义）
			var parentName string
			if isRemote {
				// 远程路径：使用字符串操作提取目录名
				trimmedPath := strings.TrimRight(parentPath, "/\\")
				lastSlash := strings.LastIndexAny(trimmedPath, "/\\")
				if lastSlash >= 0 {
					parentName = trimmedPath[lastSlash+1:]
				} else {
					parentName = trimmedPath
				}
			} else {
				parentName = filepath.Base(parentPath)
			}
			newBookGroup.Title = parentName
			for _, child := range sameParentBookList {
				newBookGroup.ChildBooksID = append(newBookGroup.ChildBooksID, child.BookID)
			}
			newBookGroup.ChildBooksNum = len(sameParentBookList)
			depthBooksMap[depth-1] = append(depthBooksMap[depth-1], newBookGroup)
			groups = append(groups, newBookGroup)
		}
	}
	// 全部计算成功后再替换，单个目录失败不能清空其他书组。
	for _, group := range previousGroups {
		store.BookMap.Delete(group.BookID)
	}
	for _, group := range groups {
		store.BookMap.Store(group.BookID, group)
	}
	return nil
}
