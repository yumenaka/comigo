package scan

import (
	"path/filepath"
	"strings"
	"time"

	"github.com/yumenaka/comigo/assets/locale"
	"github.com/yumenaka/comigo/config"
	"github.com/yumenaka/comigo/model"
	"github.com/yumenaka/comigo/tools"
	"github.com/yumenaka/comigo/tools/comigo_remote"
	"github.com/yumenaka/comigo/tools/logger"
	"github.com/yumenaka/comigo/tools/vfs"
)

// InitStore 扫描书库路径，取得路径里的书籍
// 支持本地路径和远程 URL（WebDAV 等）
func InitStore(storePath string, cfg ConfigInterface) error {
	scanMutex.Lock()
	defer scanMutex.Unlock()

	InitConfig(cfg)

	// 每轮只读取一次旧书籍，逐文件重扫直接按路径查找，避免数据库反复加载全库。
	books, err := model.ListBookIndex(false)
	if err != nil {
		return err
	}
	ids, err := model.NewStoreBookIDIndex(model.IStore, books)
	if err != nil {
		return err
	}
	if tools.DetectStoreURL(storePath).Type == tools.StoreBackendComigo {
		return initComigoStore(storePath, cfg, ids, books)
	}
	failures := readFailures()
	defer failures.flush()
	storeKey, remote, err := tools.NormalizeStoreURLForCompare(storePath)
	if err != nil {
		return err
	}
	var fs vfs.FileSystem
	if remote {
		opts := vfs.DefaultOptions()
		opts.Debug = cfg.GetDebug()
		opts.Timeout = cfg.GetTimeoutLimitForScan()
		fs, err = vfs.GetOrCreate(storeKey, opts)
	} else {
		fs, err = vfs.NewLocalFS(storeKey)
	}
	if err != nil {
		return err
	}
	booksByPath := make(map[string]*model.Book)
	for _, book := range books {
		if book.StoreUrl == storeKey && book.Type != model.TypeBooksGroup {
			booksByPath[book.BookPath] = book
		}
	}
	return scanPath(fs, storeKey, booksByPath, ids, failures)
}

// scanPath 目录和单文件共用指纹检查、失败记录和入库顺序。远程实例由 VFS 管理。
func scanPath(fs vfs.FileSystem, root string, previous map[string]*model.Book, ids *model.BookIDIndex, failures *scanFailures) error {
	base := fs.GetBasePath()
	if base == "" {
		base = "/"
	}
	if fs.IsRemote() {
		logger.Infof(locale.GetString("log_scan_start_hint_remote"), root, base)
	} else {
		logger.Infof(locale.GetString("scan_start_hint")+" %s", root)
	}
	info, err := fs.Stat(base)
	if err != nil {
		return err
	}
	var books []*model.Book
	var files []model.PageInfo
	if info.IsDir() {
		node, found, err := HandleDirectoryVFS(fs, base, 0)
		if err != nil {
			return err
		}
		appendDirBooks(&books, fs, node, root, 0, previous, ids)
		files = found
	} else {
		files = []model.PageInfo{{Name: info.Name(), Path: base, Size: info.Size(), ModTime: info.ModTime()}}
	}
	remote := fs.IsRemote()
	for _, file := range files {
		if !IsSupportFile(file.Name) || (info.IsDir() && strings.HasPrefix(file.Name, ".")) {
			continue
		}
		if failures.skip(root, file.Path, file.Size, file.ModTime, remote) || unchangedBook(previous[file.Path], file.Size, file.ModTime) {
			continue
		}
		rel, err := fs.RelPath(base, file.Path)
		if err != nil {
			logger.Infof(locale.GetString("log_failed_to_get_relative_path"), err)
			continue
		}
		depth := strings.Count(filepath.ToSlash(rel), "/")
		b, err := scanFileGetBook(fs, file, root, depth, ids)
		if err != nil {
			failures.record(root, file.Path, file.Size, file.ModTime, remote, err)
			if !info.IsDir() {
				return err
			}
			logger.Info(err)
			continue
		}
		failures.clear(root, file.Path, remote)
		books = append(books, b)
	}
	if len(books) > 0 {
		logger.Infof(locale.GetString("how_many_books_update"), root, len(books))
	}
	return addBooksToStore(books, previous)
}

// initComigoStore 扫描另一个 Comigo 服务，只保存远端元数据和代理定位信息。
func initComigoStore(storeURL string, cfg ConfigInterface, ids *model.BookIDIndex, existing []*model.Book) error {
	previous := make(map[string]*model.Book)
	for _, b := range existing {
		if b.StoreUrl == storeURL {
			previous[b.RemoteBookID] = b
		}
	}
	logger.Infof(locale.GetString("log_scan_remote_store_start"), storeURL)
	client, err := comigo_remote.NewClient(storeURL, cfg.GetTimeoutLimitForScan())
	if err != nil {
		return err
	}
	shelves, err := client.GetTopShelf("default")
	if err != nil {
		return err
	}

	storeKey, err := comigo_remote.StoreKey(storeURL)
	if err != nil {
		return err
	}
	// 按远端原始 ID 去重，本机短 ID 碰撞不代表同一本书。
	remoteIDs := map[string]string{}
	var books []*model.Book
	scanStart := time.Now()
	lastProgressLog := scanStart.Add(-2 * time.Second)
	// 每 2 秒输出一次远端扫描进度；大量小请求不会触发 timeout 等待日志，也要让用户看到进展。
	logProgress := func(stage string) {
		if time.Since(lastProgressLog) < 2*time.Second {
			return
		}
		logger.Infof(locale.GetString("log_scan_remote_comigo_progress"), storeURL, len(remoteIDs), len(books), stage, time.Since(scanStart).Round(time.Second))
		lastProgressLog = time.Now()
	}
	logProgress("top-shelf")

	// 遍历中的节点和跳过的书先标为空，避免书组环或被过滤的子书产生无效链接。
	var fetchBook func(string, string, string, bool) (string, error)
	fetchBook = func(remoteBookID, shelfKey, shelfName string, topLevel bool) (string, error) {
		if id, seen := remoteIDs[remoteBookID]; seen {
			return id, nil
		}
		remoteIDs[remoteBookID] = ""
		remoteBook, err := client.GetBook(remoteBookID, "default")
		if err != nil {
			return "", err
		}
		if remoteBook.IsRemote {
			return "", nil
		}
		if !acceptsPages(remoteBook) {
			// 暂时不合格的旧书继续保留上次索引，首次扫描则不加入父组。
			if old := previous[remoteBookID]; old != nil {
				remoteIDs[remoteBookID] = old.BookID
			}
			return remoteIDs[remoteBookID], nil
		}
		indexedBook := &model.Book{BookInfo: model.BookInfo{
			RemoteBookID: remoteBookID, RemoteStoreKey: storeKey,
			RemoteShelfKey: shelfKey, RemoteShelfName: shelfName,
		}}
		if err := ids.Assign(&indexedBook.BookInfo); err != nil {
			return "", err
		}
		localBook := comigo_remote.LocalizeBook(storeURL, remoteBook, indexedBook)
		if topLevel {
			// 远端顶层列表才知道它属于哪个顶级书库；旧版详情 API 不暴露远端 StoreUrl。
			localBook.Depth = 0
		}
		logProgress(remoteBook.Title)
		for _, child := range remoteBook.ChildBooksID {
			id, err := fetchBook(child, shelfKey, shelfName, false)
			if err != nil {
				return "", err
			}
			if id != "" {
				localBook.ChildBooksID = append(localBook.ChildBooksID, id)
			}
		}
		localBook.ChildBooksNum = len(localBook.ChildBooksID)
		remoteIDs[remoteBookID] = localBook.BookID
		books = append(books, localBook)
		return localBook.BookID, nil
	}

	for shelfIndex, shelf := range shelves {
		shelfKey := comigo_remote.ShelfKey(storeURL, shelf, shelfIndex)
		shelfName := shelf.DisplayName
		for _, bookInfo := range shelf.BookInfos {
			if _, err := fetchBook(bookInfo.BookID, shelfKey, shelfName, true); err != nil {
				return err
			}
		}
	}

	// 完整获取并保存成功后才清理旧索引；临时网络失败不能被当作远端删除。
	if err := addBooksToStore(books, previous); err != nil {
		return err
	}
	return deleteStaleComigoRemoteBooks(storeURL, existing, remoteIDs)
}

// deleteStaleComigoRemoteBooks 只清理扫描前已有且本次确认失效的远端索引。
func deleteStaleComigoRemoteBooks(storeURL string, existing []*model.Book, current map[string]string) error {
	for _, b := range existing {
		if b.StoreUrl != storeURL {
			continue
		}
		generated := b.Type == model.TypeBooksGroup && b.RemoteBookID == "" && b.RemoteStoreKey != ""
		if generated || b.RemoteBookID != "" && current[b.RemoteBookID] == "" {
			if err := model.IStore.DeleteBook(b.BookID); err != nil {
				return err
			}
		}
	}
	return nil
}

// unchangedBook 只判断指纹，不在解析和过滤成功前改动旧索引。
func unchangedBook(b *model.Book, size int64, modified time.Time) bool {
	if b == nil || !config.SupportsBookVersion(b.CreatedByVersion) || b.FileSize != size || !b.Modified.Equal(modified) {
		return false
	}
	if b.Type == model.TypeZip || b.Type == model.TypeCbz || b.Type == model.TypeEpub {
		return b.ZipTextEncoding == cfg.GetZipFileTextEncoding()
	}
	return true
}
