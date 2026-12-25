package store

import (
	"encoding/json"
	"errors"
	"fmt"
	"net/url"
	"os"
	"path/filepath"
	"strings"
	"sync"

	"github.com/jxskiss/base62"
	"github.com/yumenaka/comigo/assets/locale"
	"github.com/yumenaka/comigo/config"
	"github.com/yumenaka/comigo/model"
	"github.com/yumenaka/comigo/tools"
	"github.com/yumenaka/comigo/tools/logger"
)

// StoreInRam 内存书库，扫描后生成。可以有多个子书库。
type StoreInRam struct {
	StoreInfo
	ChildStores  sync.Map     // key为路径 存储 *Store
	PendingBooks sync.Map     // 待重扫的旧书籍，按书库和路径匹配，保留书签及已读状态
	booksMu      sync.RWMutex // 串行检查和写入，避免不同书库抢占同一个 ID。
}

// pendingBookKey 优先按书库和路径匹配；缺路径的旧 metadata 仍按 BookID 恢复。
func pendingBookKey(book *model.Book) [2]string {
	if book.BookPath == "" || book.StoreUrl == "" {
		return [2]string{"", book.BookID}
	}
	return [2]string{book.StoreUrl, book.BookPath}
}

// GenerateBookGroup 重建所有子书库的书组。
func (ramStore *StoreInRam) GenerateBookGroup() (e error) {
	ramStore.booksMu.Lock()
	defer ramStore.booksMu.Unlock()
	ids, err := model.NewStoreBookIDIndex(ramStore, ramStore.listBooks())
	if err != nil {
		return err
	}
	// 遍历所有子书库
	for _, value := range ramStore.ChildStores.Range {
		s := value.(*Store)
		err := s.GenerateBookGroup(ids)
		if err != nil {
			e = err
		}
	}
	model.LibraryRevision.Add(1)
	return e
}

// ListBooks 列出所有书籍
func (ramStore *StoreInRam) ListBooks() ([]*model.Book, error) {
	ramStore.booksMu.RLock()
	defer ramStore.booksMu.RUnlock()
	return ramStore.listBooks(), nil
}

// listBooks 调用方持有读锁或写锁，换 ID 和重建书组时不返回中间状态。
func (ramStore *StoreInRam) listBooks() []*model.Book {
	var books []*model.Book
	// 遍历 ChildStores 中的所有书籍
	for _, value := range ramStore.ChildStores.Range {
		childStore := value.(*Store)
		for _, value := range childStore.BookMap.Range {
			book := value.(*model.Book)
			books = append(books, book)
		}
	}
	return books
}

// SaveMetaJson 将单本书籍信息保存为 JSON 文件
func SaveMetaJson(book *model.Book) error {
	configDir, err := config.GetConfigDir()
	if err != nil {
		return err
	}
	// 构造保存路径
	metaPath := filepath.Join(configDir, "metadata")
	// 序列化书籍为 metadata JSON。普通 API JSON 会隐藏本地路径；
	// metadata 文件仍必须写入内部路径字段，否则重启后无法定位原始文件。
	jsonData, err := marshalBookMetaJSON(book)
	if err != nil {
		return err
	}
	// StoreID是书库URL路径的 base62 编码
	cacheDir := filepath.Join(metaPath, book.GetStoreID())
	// 创建保存目录
	err = os.MkdirAll(cacheDir, os.ModePerm)
	if err != nil {
		return err
	}
	// 构造文件路径
	fileName := filepath.Join(cacheDir, book.BookID+".json")
	// 先写同目录临时文件，再替换旧 JSON，写入失败或中断时仍可恢复旧阅读历史。
	// CreateTemp 的 0600 权限也会收紧历史 metadata 的宽松权限。
	tempFile, err := os.CreateTemp(cacheDir, ".metadata-*.tmp")
	if err != nil {
		return err
	}
	defer os.Remove(tempFile.Name())
	if _, err := tempFile.Write(jsonData); err != nil {
		_ = tempFile.Close()
		return err
	}
	if err := tempFile.Close(); err != nil {
		return err
	}
	return os.Rename(tempFile.Name(), fileName)
}

// bookMetadata 仅用于本地持久化，普通 API 仍隐藏书库路径和远端信息。
type bookMetadata struct {
	*model.Book
	BookPath        string `json:"book_path"`
	StoreUrl        string `json:"store_url"`
	RemoteURL       string `json:"remote_url,omitempty"`
	RemoteBookID    string `json:"remote_book_id,omitempty"`
	RemoteStoreKey  string `json:"remote_store_key,omitempty"`
	RemoteShelfKey  string `json:"remote_shelf_key,omitempty"`
	RemoteShelfName string `json:"remote_shelf_name,omitempty"`
	ParentFolder    string `json:"parent_folder,omitempty"`
}

// marshalBookMetaJSON 用原始页面字段覆盖公开视图，保留路径且不复制整页。
func marshalBookMetaJSON(b *model.Book) ([]byte, error) {
	type page model.PageInfo
	meta := struct {
		bookMetadata
		Cover     page `json:"cover"`
		PageInfos []*page
	}{
		bookMetadata: bookMetadata{
			Book: b, BookPath: b.BookPath, StoreUrl: b.StoreUrl, ParentFolder: b.ParentFolder,
			RemoteURL: b.RemoteURL, RemoteBookID: b.RemoteBookID, RemoteStoreKey: b.RemoteStoreKey,
			RemoteShelfKey: b.RemoteShelfKey, RemoteShelfName: b.RemoteShelfName,
		},
		Cover: page(b.Cover),
	}
	if b.PageInfos != nil {
		meta.PageInfos = make([]*page, len(b.PageInfos))
		for i := range b.PageInfos {
			meta.PageInfos[i] = (*page)(&b.PageInfos[i])
		}
	}
	return json.MarshalIndent(meta, "", "  ")
}

// unmarshalBookMetaJSON 一次解码书籍、页面和仅用于持久化的字段。
func unmarshalBookMetaJSON(data []byte, b *model.Book) error {
	meta := bookMetadata{Book: b}
	if err := json.Unmarshal(data, &meta); err != nil {
		return err
	}
	b.BookPath, b.StoreUrl, b.ParentFolder = meta.BookPath, meta.StoreUrl, meta.ParentFolder
	b.RemoteURL, b.RemoteBookID = meta.RemoteURL, meta.RemoteBookID
	b.RemoteStoreKey, b.RemoteShelfKey, b.RemoteShelfName = meta.RemoteStoreKey, meta.RemoteShelfKey, meta.RemoteShelfName
	return nil
}

// DeleteBookJson 书组可能只在内存中生成，没有对应文件。
func DeleteBookJson(book *model.Book) error {
	configDir, err := config.GetConfigDir()
	if err != nil {
		return err
	}
	err = os.Remove(filepath.Join(configDir, "metadata", book.GetStoreID(), book.BookID+".json"))
	if errors.Is(err, os.ErrNotExist) {
		return nil
	}
	return err
}

// LoadBooks 从本地路径加载书籍信息
func (ramStore *StoreInRam) LoadBooks() error {
	ramStore.booksMu.Lock()
	defer ramStore.booksMu.Unlock()
	configDir, err := config.GetConfigDir()
	if err != nil {
		return err
	}
	metaPath := filepath.Join(configDir, "metadata")
	logger.Infof(locale.GetString("log_loading_books_from"), metaPath)
	logger.Infof(locale.GetString("log_configured_store_urls"), config.GetCfg().StoreUrls)
	// 遍历所有 storeUrl 对应的目录
	for _, storeUrl := range config.GetCfg().StoreUrls {
		storeID, _, err := tools.NormalizeStoreURLForCompare(storeUrl)
		if err != nil {
			return err
		}
		// 计算缓存目录路径
		cacheDir := filepath.Join(metaPath, base62.EncodeToString([]byte(storeID)))
		// 检查目录是否存在
		_, err = os.Stat(cacheDir)
		// 目录不存在是正常的（首次运行），不返回错误
		if os.IsNotExist(err) {
			logger.Infof(locale.GetString("log_book_data_directory_not_exist"), cacheDir)
			continue
		}
		// 其他错误
		if err != nil {
			logger.Infof(locale.GetString("log_error_accessing_book_data_directory"), err)
			continue
		}
		// 读取目录中的所有文件
		entries, err := os.ReadDir(cacheDir)
		if err != nil {
			logger.Infof(locale.GetString("log_error_reading_book_data_directory"), err)
			return err
		}
		// 统计加载成功的书籍数量
		loadedCount := 0
		// 遍历所有文件
		for _, entry := range entries {
			// 跳过目录，只处理文件
			if entry.IsDir() {
				logger.Infof(locale.GetString("log_skipping_directory"), entry.Name())
				continue
			}
			// 只处理 .json 文件
			fileName := entry.Name()
			if !strings.HasSuffix(fileName, ".json") {
				continue
			}
			// 读取文件内容
			filePath := filepath.Join(cacheDir, fileName)
			jsonData, err := os.ReadFile(filePath)
			if err != nil {
				logger.Infof(locale.GetString("log_error_reading_file"), fileName, err)
				continue // 跳过这个文件，继续处理其他文件
			}
			// 反序列化为 Book 对象
			var book model.Book
			if err := unmarshalBookMetaJSON(jsonData, &book); err != nil {
				logger.Infof(locale.GetString("log_warning_corrupted_json_file"), fileName, err)
				continue
			}
			// 历史文件可能权限过宽，仅修正权限，不重写内容。
			if info, err := entry.Info(); err == nil && info.Mode().IsRegular() && info.Mode().Perm()&0077 != 0 {
				if err := os.Chmod(filePath, 0600); err != nil {
					return err
				}
			}
			if book.BookPath == "" || book.StoreUrl == "" {
				// 缺字段时等待重扫，旧 JSON 保留到新数据成功落盘，避免扫描失败丢失历史。
				if book.BookID != "" {
					ramStore.PendingBooks.Store(pendingBookKey(&book), &book)
				}
				continue
			}
			// 仅低于数据格式支持下限（或没有有效版本）时重扫，普通升级直接沿用 JSON。
			minimumVersion := config.GetMinSupportedVersion()
			if !config.SupportsBookVersion(book.CreatedByVersion) {
				logger.Infof(locale.GetString("log_book_version_mismatch_skip"), book.BookID, book.CreatedByVersion, minimumVersion)
				ramStore.PendingBooks.Store(pendingBookKey(&book), &book)
				continue
			}
			// 源书库可能暂时离线，仅由显式清理操作回收索引。
			err = ramStore.putBook(&book, nil, false)
			if err != nil {
				logger.Infof(locale.GetString("log_error_adding_book_to_store"), book.BookID, err)
				continue // 跳过这本书，继续处理其他书籍
			}
			loadedCount++
			if loadedCount%50 == 0 {
				logger.Infof(locale.GetString("log_loaded_books_so_far"), loadedCount, cacheDir)
			}
		}
		logger.Infof(locale.GetString("log_successfully_loaded_books"), loadedCount, cacheDir)
	}

	return nil
}

// StoreBook 新书先落盘再发布，迁移失败时旧 JSON 仍然可用。
func (s *StoreInRam) StoreBook(b *model.Book) error {
	s.booksMu.Lock()
	defer s.booksMu.Unlock()
	key := pendingBookKey(b)
	previous, pending := s.PendingBooks.Load(key)
	if !pending {
		key = [2]string{"", b.BookID}
		previous, pending = s.PendingBooks.Load(key)
	}
	old, _ := previous.(*model.Book)
	if err := s.putBook(b, old, true); err != nil {
		return err
	}
	if pending {
		s.PendingBooks.Delete(key)
	}
	return nil
}

// ReplaceBook 与进度更新串行，只有新书成功落盘后才移除原索引。
func (s *StoreInRam) ReplaceBook(previousID string, b *model.Book) error {
	s.booksMu.Lock()
	defer s.booksMu.Unlock()
	old, err := s.GetBook(previousID)
	if err != nil {
		return err
	}
	return s.putBook(b, old, true)
}

// putBook 调用方持有写锁。仅在加载已有 JSON 时跳过写盘。
func (s *StoreInRam) putBook(b, old *model.Book, persist bool) error {
	if b.BookID == "" {
		return errors.New(locale.GetString("err_add_book_empty_bookid"))
	}
	if existing, err := s.GetBook(b.BookID); err == nil {
		if err := model.CheckBookID(&existing.BookInfo, &b.BookInfo); err != nil {
			return err
		}
	}
	for _, value := range s.PendingBooks.Range {
		if err := model.CheckBookID(&value.(*model.Book).BookInfo, &b.BookInfo); err != nil {
			return err
		}
	}
	if old != nil {
		b.RestoreReadingState(old)
	}
	if persist {
		if err := SaveMetaJson(b); err != nil {
			return err
		}
		// 旧文件无法删除时撤销新文件，原书及待迁移进度仍可重试。
		if old != nil && old.BookID != b.BookID {
			if err := DeleteBookJson(old); err != nil {
				return errors.Join(err, DeleteBookJson(b))
			}
			if v, ok := s.ChildStores.Load(old.StoreUrl); ok {
				v.(*Store).BookMap.Delete(old.BookID)
			}
		}
	}
	value, ok := s.ChildStores.Load(b.StoreUrl)
	if !ok {
		value = &Store{StoreInfo: StoreInfo{BackendURL: b.StoreUrl, Name: filepath.Base(b.StoreUrl), Description: "Comigo StoreInfo for " + b.StoreUrl}}
		s.ChildStores.Store(b.StoreUrl, value)
	}
	value.(*Store).BookMap.Store(b.BookID, b)
	model.LibraryRevision.Add(1)
	return nil
}

// StoreBooks 添加多本书
func (ramStore *StoreInRam) StoreBooks(books []*model.Book) error {
	var storeErrors []error
	for _, b := range books {
		if err := ramStore.StoreBook(b); err != nil {
			logger.Infof(locale.GetString("log_error_adding_book"), b.BookID, err)
			storeErrors = append(storeErrors, err)
		}
	}
	return errors.Join(storeErrors...)
}

// GetBook 根据 BookID 获取书籍
func (ramStore *StoreInRam) GetBook(id string) (*model.Book, error) {
	// 遍历 ChildStores ，获取指定 ID 的书籍
	for _, value := range ramStore.ChildStores.Range {
		childStore := value.(*Store)
		if value, ok := childStore.BookMap.Load(id); ok {
			b := value.(*model.Book)
			return b, nil
		}
	}
	return nil, fmt.Errorf(locale.GetString("err_getbook_cannot_find"), id)
}

// StoreBookMark 更新阅读进度或手动书签。
func (s *StoreInRam) StoreBookMark(mark *model.BookMark) error {
	return s.updateMark(*mark, false)
}

// DeleteBookMark 按类型和页码删除书签。
func (s *StoreInRam) DeleteBookMark(id string, typ model.MarkType, page int) error {
	return s.updateMark(model.BookMark{BookID: id, Type: typ, PageIndex: page}, true)
}

// updateMark 只复制变化的书签，页面与旧快照共享。写盘成功后再发布新快照。
func (s *StoreInRam) updateMark(mark model.BookMark, remove bool) error {
	s.booksMu.Lock()
	defer s.booksMu.Unlock()
	book, err := s.GetBook(mark.BookID)
	if err != nil {
		return fmt.Errorf(locale.GetString("err_storebookmark_cannot_find"), mark.BookID)
	}
	next := *book
	next.BookMarks, err = book.BookMarks.Updated(mark, remove)
	if err != nil {
		return err
	}
	return s.putBook(&next, nil, true)
}

// GetBookMarks 调用者可独立修改返回值。
func (s *StoreInRam) GetBookMarks(id string) (*model.BookMarks, error) {
	b, err := s.GetBook(id)
	if err != nil {
		return nil, fmt.Errorf(locale.GetString("err_getbookmark_cannot_find"), id)
	}
	marks := append(model.BookMarks(nil), b.BookMarks...)
	return &marks, nil
}

// DeleteBook 删除和替换共享写锁，防止并发变更覆盖新索引。
func (ramStore *StoreInRam) DeleteBook(id string) error {
	ramStore.booksMu.Lock()
	defer ramStore.booksMu.Unlock()

	for _, value := range ramStore.ChildStores.Range {
		childStore := value.(*Store)
		if b, ok := childStore.BookMap.Load(id); ok {
			if err := DeleteBookJson(b.(*model.Book)); err != nil {
				return err
			}
			childStore.BookMap.Delete(id)
			model.LibraryRevision.Add(1)
			return nil
		}
	}
	return fmt.Errorf(locale.GetString("err_deletebook_cannot_find"), id)
}

// TopOfShelfInfo 获取顶层书架信息
func TopOfShelfInfo(sortBy string) ([]model.StoreBookInfo, error) {

	books, err := model.ListBookIndex(sortBy == "last_read")
	if err != nil {
		return nil, err
	}
	return TopShelves(books, sortBy)
}

// TopShelves 从请求已有的索引构造顶层书架，避免模板再次读库。
func TopShelves(allBooks []*model.Book, sortBy string) ([]model.StoreBookInfo, error) {
	byStore := make(map[string][]*model.Book)
	for _, b := range allBooks {
		byStore[b.StoreUrl] = append(byStore[b.StoreUrl], b)
	}
	var shelves []model.StoreBookInfo
	for _, url := range config.GetCfg().StoreUrls {
		key, remote, err := tools.NormalizeStoreURLForCompare(url)
		if err != nil {
			return nil, err
		}
		books := byStore[key]
		split := tools.DetectStoreURL(url).Type == tools.StoreBackendComigo
		// 普通书库只有一个书架，Comigo 按远端书架拆分，空书库也保留入口。
		start := len(shelves)
		positions := map[string]int{}
		shelf := func(id, name string) *model.StoreBookInfo {
			if !split {
				id, name = key, ""
			} else {
				if id == "" {
					id = key
				}
				id = key + "\x00" + id
			}
			if pos, ok := positions[id]; ok {
				return &shelves[pos]
			}
			if name == "" {
				name = displayStoreName(key)
			}
			positions[id] = len(shelves)
			shelves = append(shelves, model.StoreBookInfo{StoreUrl: id, DisplayName: name, IsRemote: remote})
			return &shelves[len(shelves)-1]
		}
		if len(books) == 0 {
			shelf("", "")
		}
		for _, b := range books {
			s := shelf(b.RemoteShelfKey, b.RemoteShelfName)
			if b.Depth == 0 {
				s.BookInfos = append(s.BookInfos, b.BookInfo)
			}
			if b.Type != model.TypeBooksGroup {
				s.ChildBookNum++
			}
		}
		for i := start; i < len(shelves); i++ {
			shelves[i].BookInfos.SortBooks(sortBy, books...)
		}
	}
	if len(shelves) == 0 {
		return nil, errors.New(locale.GetString("err_cannot_find_book_topofshelf"))
	}
	return shelves, nil
}

// displayStoreName 生成首页展示用书库名，避免把本机绝对路径直接暴露到页面。
func displayStoreName(storeID string) string {
	if storeID == "" {
		return ""
	}
	if tools.IsRemoteStoreURL(storeID) {
		parsedURL, err := url.Parse(storeID)
		if err == nil && parsedURL.Host != "" {
			return parsedURL.Host
		}
		return storeID
	}
	cleanPath := filepath.Clean(storeID)
	baseName := filepath.Base(cleanPath)
	if baseName == "." || baseName == string(filepath.Separator) {
		return cleanPath
	}
	return baseName
}

// GetBookInfoListByBookFolder 根据当前书籍的真实父目录获取同目录书籍列表。
// ParentFolder 只保存展示用目录名，不能作为分组 key；这里使用 StoreUrl + BookPath 父目录避免同名目录串组。
func GetBookInfoListByBookFolder(book *model.Book, allBooks []*model.Book) (*model.BookInfos, error) {
	if book == nil {
		return nil, fmt.Errorf(locale.GetString("err_cannot_find_book_parentfolder"), "")
	}
	currentFolderKey := bookFolderKey(book.BookInfo)
	if currentFolderKey == "" {
		return nil, fmt.Errorf(locale.GetString("err_cannot_find_book_parentfolder"), book.ParentFolder)
	}

	var infoList model.BookInfos
	for _, b := range allBooks {
		if bookFolderKey(b.BookInfo) == currentFolderKey {
			infoList = append(infoList, b.BookInfo)
		}
	}
	if len(infoList) > 0 {
		infoList.SortBooks("filename")
		return &infoList, nil
	}
	return nil, fmt.Errorf(locale.GetString("err_cannot_find_book_parentfolder"), book.ParentFolder)
}

func bookFolderKey(book model.BookInfo) string {
	parentPath := bookParentPath(book)
	if parentPath == "" {
		return ""
	}
	return book.StoreUrl + "\x00" + parentPath
}

func bookParentPath(book model.BookInfo) string {
	bookPath := strings.TrimSpace(book.BookPath)
	if bookPath == "" {
		if book.ParentFolder == "" {
			return ""
		}
		// 兼容旧元数据：没有 BookPath 时只能退回到 StoreUrl + ParentFolder，避免跨书库串组。
		return book.ParentFolder
	}

	if book.Type == model.TypeDir || book.Type == model.TypeBooksGroup {
		bookPath = strings.TrimRight(bookPath, "/\\")
	}
	if book.IsRemote {
		bookPath = strings.TrimRight(bookPath, "/\\")
		lastSlash := strings.LastIndexAny(bookPath, "/\\")
		if lastSlash >= 0 {
			return bookPath[:lastSlash]
		}
		if book.RemoteURL != "" {
			return book.RemoteURL
		}
		return book.StoreUrl
	}
	return filepath.Dir(bookPath)
}

// ReserveBookIDs 待恢复 JSON 仍占用文件名，不能被其他书籍覆盖。
func (ramStore *StoreInRam) ReserveBookIDs(ids *model.BookIDIndex) (err error) {
	ramStore.PendingBooks.Range(func(_, value any) bool {
		err = ids.Reserve(&value.(*model.Book).BookInfo)
		return err == nil
	})
	return err
}
