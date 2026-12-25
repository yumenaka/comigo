package model

import (
	"path/filepath"
	"strings"
	"time"

	"github.com/jxskiss/base62"
	"github.com/yumenaka/comigo/assets/locale"
	"github.com/yumenaka/comigo/config"
	"github.com/yumenaka/comigo/tools/logger"
)

// Book 定义书籍结构
type Book struct {
	BookInfo  // 嵌入 BookInfo 结构体
	BookMarks // 书签信息
	PageInfos // 书籍内所有页面的信息
}

// CloneForView 返回用于渲染和 API 输出的书籍副本，避免排序、URL 改写污染内存书库。
func (b *Book) CloneForView() *Book {
	if b == nil {
		return nil
	}
	clone := *b
	clone.PageInfos = append(PageInfos(nil), b.PageInfos...)
	clone.BookMarks = append(BookMarks(nil), b.BookMarks...)
	clone.ChildBooksID = append([]string(nil), b.ChildBooksID...)
	return &clone
}

// ResolveCover 已持有完整书籍时，直接选取书内图片，扫描期间无需回查索引。
func (b *Book) ResolveCover() PageInfo {
	switch b.Type {
	case TypeDir, TypeZip, TypeRar, TypeCbz, TypeCbr, TypeTar, TypeEpub:
		if len(b.PageInfos) == 0 {
			return PageInfo{Name: "unknown.png", Url: "/images/unknown.png"}
		}
		return b.GuessCover()
	default:
		return b.GetCover()
	}
}

// GuessCover 猜测书籍的封面
func (b *Book) GuessCover() (cover PageInfo) {
	// 按 cover/0/1 的常见命名优先猜测封面，找不到时回退到第一页。
	for i := range b.PageInfos {
		filenameLower := strings.ToLower(b.PageInfos[i].Name)
		filenameWithoutExt := strings.TrimSuffix(filenameLower, filepath.Ext(filenameLower))
		filenameTrimmed := strings.TrimLeft(filenameWithoutExt, "0")
		if strings.Contains(filenameWithoutExt, "cover") || filenameTrimmed == "" || filenameTrimmed == "1" {
			cover = b.PageInfos[i]
			return cover
		}
	}
	if len(b.PageInfos) > 0 {
		cover = b.PageInfos[0]
	}
	return cover
}

// NewBook 初始化 Book，设置文件路径、书名、BookID 等
func (ids *BookIDIndex) NewBook(bookPath string, modified time.Time, fileSize int64, storePath string, depth int, bookType SupportFileType) (*Book, error) {
	// 初始化书籍
	book := &Book{
		BookInfo: BookInfo{
			Modified:         modified,
			FileSize:         fileSize,
			InitComplete:     false,
			Depth:            depth,
			StoreUrl:         storePath,
			Type:             bookType,
			CreatedByVersion: config.GetVersion(), // 记录创建时的版本号
		},
	}
	// 设置文件路径、书名、BookID
	book.setFilePath(bookPath).setParentFolder(bookPath).setTitle(bookPath).setAuthor()
	err := ids.Assign(&book.BookInfo)
	return book, err
}

// setPageNum 设置书籍的页数
func (b *Book) setPageNum() {
	b.PageCount = len(b.PageInfos)
}

// SortPages 对页面进行排序
func (b *Book) SortPages(s string) {
	if b.Type == TypeEpub && s == "default" {
		return
	}
	if s != "" {
		b.PageInfos.SortImages(s)
	}
}

// SortPagesByImageList 根据给定的文件列表排序页面（用于 EPUB）
func (b *Book) SortPagesByImageList(imageList []string) {
	if len(imageList) == 0 {
		return
	}
	imageInfos := b.PageInfos
	var reSortList []PageInfo
	for _, imgName := range imageList {
		for _, imgInfo := range imageInfos {
			if imgInfo.Name == imgName {
				reSortList = append(reSortList, imgInfo)
				break
			}
		}
	}
	if len(reSortList) == 0 {
		logger.Infof(locale.GetString("epub_cannot_resort")+"%s", b.BookPath)
		return
	}
	// 添加不在列表中的图片
	for _, imgInfo := range imageInfos {
		found := false
		for _, imgName := range imageList {
			if imgInfo.Name == imgName {
				found = true
				break
			}
		}
		if !found {
			reSortList = append(reSortList, imgInfo)
		}
	}
	b.PageInfos = reSortList
}

// GetStoreID 获取编码后的书库ID，StoreID是书库URL路径的 base62 编码
func (b *Book) GetStoreID() string {
	return base62.EncodeToString([]byte(b.StoreUrl))
}

// GetPageCount 获取页数
func (b *Book) GetPageCount() int {
	if !b.InitComplete {
		b.setPageNum()
		b.InitComplete = true
	}
	return b.PageCount
}

// GetAllBooksNumber 仅统计当前书架上的非书组记录。
func GetAllBooksNumber() int {
	if db, ok := IStore.(interface{ CountBooks([]string) (int, error) }); ok {
		stores, err := activeStores()
		if err == nil {
			var n int
			n, err = db.CountBooks(stores)
			if err == nil {
				return n
			}
		}
		logger.Infof(locale.GetString("log_error_listing_books"), err)
		return 0
	}
	books, err := ListShelfBooks(false)
	if err != nil {
		logger.Infof(locale.GetString("log_error_listing_books"), err)
	}
	n := 0
	for _, b := range books {
		if b.Type != TypeBooksGroup {
			n++
		}
	}
	return n
}

// RestoreReadingState 重扫入库时保留最新阅读状态，不能修改旧快照的书签。
func (b *Book) RestoreReadingState(old *Book) {
	b.BookComplete = old.BookComplete
	b.BookMarks = append(BookMarks(nil), old.BookMarks...)
	storeID := b.GetStoreID()
	for i := range b.BookMarks {
		b.BookMarks[i].BookID = b.BookID
		b.BookMarks[i].BookStoreID = storeID
	}
}
