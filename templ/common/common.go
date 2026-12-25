package common

import (
	"encoding/base64"
	"fmt"
	"mime"
	"net/url"
	"path/filepath"
	"slices"

	"github.com/yumenaka/comigo/assets/locale"
	"github.com/yumenaka/comigo/config"
	"github.com/yumenaka/comigo/model"
	"github.com/yumenaka/comigo/store"
	"github.com/yumenaka/comigo/tools/comigo_remote"
	fileutil "github.com/yumenaka/comigo/tools/file"
	"github.com/yumenaka/comigo/tools/logger"
)

// GetPageTitle 获取页面标题
func GetPageTitle(bookID string, nowBookNum int, storeBookInfos []model.StoreBookInfo, childBookInfos []model.BookInfo) string {
	if bookID == "" {
		return fmt.Sprintf("%v(x%v) ", config.GetCfg().GetTopStoreName(), nowBookNum)
	}
	groupBook, err := model.GetShelfBook(bookID)
	if err != nil {
		logger.Infof(locale.GetString("log_getbook_error_scroll"), err)
		return "Comigo " + config.GetVersion()
	}
	return groupBook.Title
}

// GetBookTitle 获取页面标题
func GetBookTitle(bookID string) string {
	if bookID == "" {
		return "Comigo " + config.GetVersion()
	}
	groupBook, err := model.GetShelfBook(bookID)
	if err != nil {
		logger.Infof(locale.GetString("log_getbook_error_scroll"), err)
		return "Comigo " + config.GetVersion()
	}
	return groupBook.Title
}

// GetReturnUrl 子书架返回链接仅需索引中的父组 ID。
func GetReturnUrl(id string) string {
	if id == "" {
		return config.PrefixPath("/")
	}
	books, err := model.ListShelfBooks(false)
	if err != nil {
		logger.Infof(locale.GetString("log_error_listing_books"), err)
	}
	return parentLink(id, books)
}

// parentLink 从已有书目查找父组，避免对父组重新查库。
func parentLink(id string, books []*model.Book) string {
	for _, b := range books {
		if b.Type == model.TypeBooksGroup && slices.Contains(b.ChildBooksID, id) {
			return config.PrefixPath("/shelf/" + b.BookID)
		}
	}
	return config.PrefixPath("/")
}

// ReaderNav 阅读页标题栏、抽屉和上下册按钮共享的数据。
type ReaderNav struct {
	ReturnURL string
	Siblings  *model.BookInfos
	Count     int
}

// ReaderNavigation 每个阅读请求只读取一次书目，不查询页面或书签。
func ReaderNavigation(b *model.Book) ReaderNav {
	nav := ReaderNav{ReturnURL: config.PrefixPath("/")}
	if b == nil {
		return nav
	}
	books, err := model.ListShelfBooks(false)
	if err != nil {
		logger.Infof(locale.GetString("log_error_listing_books"), err)
		return nav
	}
	nav.ReturnURL = parentLink(b.BookID, books)
	nav.Siblings, _ = store.GetBookInfoListByBookFolder(b, books)
	for _, item := range books {
		if item.Type != model.TypeBooksGroup {
			nav.Count++
		}
	}
	return nav
}

// RawBookURL 生成单文件书籍的原始文件访问地址。
// HTML/音视频这类单文件内容不需要阅读模板时，应跳转到该地址交给 raw API 返回源文件。
func RawBookURL(book *model.Book) string {
	if book == nil {
		return config.PrefixPath("/")
	}
	return RawBookInfoURL(book.BookInfo)
}

// RawBookInfoURL 根据 BookInfo 生成原始文件访问地址。
// 前端播放器、HTML 直出等场景只需要稳定的公开 URL，不需要知道本地 BookPath。
func RawBookInfoURL(book model.BookInfo) string {
	if book.BookID == "" {
		return config.PrefixPath("/")
	}
	fileName := book.Title
	if fileName == "" {
		fileName = filepath.Base(book.BookPath)
	}
	rawURL := config.PrefixPath("/api/raw/" + url.PathEscape(book.BookID) + "/" + url.PathEscape(fileName))
	if book.RemoteStoreKey != "" {
		rawURL += "?remote_store=" + url.QueryEscape(book.RemoteStoreKey)
	}
	return rawURL
}

// GetFileBase64Text 复用页面已加载的书籍，避免逐页回查书库。
func GetFileBase64Text(book *model.Book, fileName string) string {
	if book.RemoteBookID != "" && book.RemoteStoreKey != "" {
		return getRemoteComigoFileBase64Text(book, fileName)
	}

	// 获取图片数据的选项
	option := fileutil.GetPictureDataOption{
		PictureName:      fileName,
		BookID:           book.BookID,
		IsRemote:         book.IsRemote,
		RemoteURL:        book.RemoteURL,
		BookIsPDF:        book.Type == model.TypePDF,
		BookIsDir:        book.Type == model.TypeDir,
		BookIsNonUTF8Zip: book.NonUTF8Zip,
		ZipTextEncoding:  book.ZipTextEncoding,
		BookPath:         book.BookPath,
		Debug:            config.GetCfg().Debug,
		UseCache:         config.GetCfg().UseCache,
	}

	// 获取图片数据
	imgData, _, err := fileutil.GetPictureData(option)
	if err != nil {
		logger.Infof(locale.GetString("log_getpicturedata_error"), err)
		return ""
	}

	// 转换为Base64字符串
	mimeType := mime.TypeByExtension(filepath.Ext(fileName))
	if mimeType == "" {
		mimeType = "application/octet-stream"
	}
	dataURI := "data:" + mimeType + ";base64," + base64.StdEncoding.EncodeToString(imgData)

	return dataURI
}

// getRemoteComigoFileBase64Text 实时从远端 Comigo 拉取图片，用于生成便携网页。
func getRemoteComigoFileBase64Text(book *model.Book, fileName string) string {
	storeURL, err := comigo_remote.MatchStoreByKey(config.GetCfg().StoreUrls, book.RemoteStoreKey)
	if err != nil {
		logger.Infof("%s", err)
		return ""
	}
	client, err := comigo_remote.NewClient(storeURL, config.GetCfg().TimeoutLimitForScan)
	if err != nil {
		logger.Infof("%s", err)
		return ""
	}
	query := url.Values{}
	query.Set("id", book.RemoteBookID)
	query.Set("filename", fileName)
	imgData, contentType, err := client.GetBytes("/api/get-file", query)
	if err != nil {
		logger.Infof(locale.GetString("log_getpicturedata_error"), err)
		return ""
	}
	if contentType == "" {
		contentType = mime.TypeByExtension(filepath.Ext(fileName))
	}
	if contentType == "" {
		contentType = "application/octet-stream"
	}
	return "data:" + contentType + ";base64," + base64.StdEncoding.EncodeToString(imgData)
}
