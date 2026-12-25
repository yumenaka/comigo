package shelf

import (
	"fmt"
	"net/http"
	"net/url"
	"strings"

	"github.com/labstack/echo/v4"
	"github.com/yumenaka/comigo/assets"
	"github.com/yumenaka/comigo/assets/locale"
	"github.com/yumenaka/comigo/config"
	"github.com/yumenaka/comigo/model"
	"github.com/yumenaka/comigo/store"
	"github.com/yumenaka/comigo/templ/common"
	"github.com/yumenaka/comigo/templ/pages/error_page"
	"github.com/yumenaka/comigo/tools/comigo_remote"
	"github.com/yumenaka/comigo/tools/logger"
)

// shelfIndex 本次请求的书籍与进度，远程进度仅在出现对应卡片时按书库加载。
type shelfIndex struct {
	books  map[string]*model.Book
	remote map[string]map[string]model.BookMarks
}

// marks 同一书库的所有卡片共用一次查询。
func (s shelfIndex) marks(b model.BookInfo) model.BookMarks {
	if b.RemoteBookID == "" || b.RemoteStoreKey == "" {
		return s.books[b.BookID].BookMarks
	}
	if _, ok := s.remote[b.RemoteStoreKey]; !ok {
		s.remote[b.RemoteStoreKey] = loadRemoteComigoBookmarks(b.RemoteStoreKey)
	}
	return s.remote[b.RemoteStoreKey][b.RemoteBookID]
}

// childCount 在本次索引中递归统计组内真实书籍。
func (s shelfIndex) childCount(b model.BookInfo) int {
	if b.Type != model.TypeBooksGroup {
		return 0
	}
	n := 0
	for range b.GroupBooks(func(id string) *model.Book { return s.books[id] }) {
		n++
	}
	return n
}

func loadRemoteComigoBookmarks(remoteStoreKey string) map[string]model.BookMarks {
	bookMarksByRemoteID := map[string]model.BookMarks{}
	storeURL, err := comigo_remote.MatchStoreByKey(config.GetCfg().StoreUrls, remoteStoreKey)
	if err != nil {
		logger.Infof("%s", err)
		return bookMarksByRemoteID
	}
	client, err := comigo_remote.NewClient(storeURL, config.GetCfg().TimeoutLimitForScan)
	if err != nil {
		logger.Infof("%s", err)
		return bookMarksByRemoteID
	}
	remoteMarks, err := client.GetAllBookmarks()
	if err != nil {
		logger.Infof("%s", err)
		return bookMarksByRemoteID
	}
	for _, item := range remoteMarks {
		mark := item.BookMark
		bookMarksByRemoteID[item.BookInfo.BookID] = append(bookMarksByRemoteID[item.BookInfo.BookID], mark)
	}
	return bookMarksByRemoteID
}

// ShelfHandler 书架和搜索共享一次书目及书签读取。
func ShelfHandler(c echo.Context) error { return renderShelf(c, c.Param("id"), "") }

// SearchHandler 空关键词返回原书架。
func SearchHandler(c echo.Context) error {
	keyword := strings.TrimSpace(c.QueryParam("keyword"))
	parent := getShelfParentID(c)
	if keyword == "" {
		return c.Redirect(http.StatusFound, getShelfReturnURL(c))
	}
	return renderShelf(c, parent, keyword)
}

// renderShelf 在同一份快照上分组、搜索和计算卡片进度。
func renderShelf(c echo.Context, parent, keyword string) error {
	books, err := model.ListShelfBooks(true)
	if err != nil {
		return err
	}
	idx := shelfIndex{books: make(map[string]*model.Book, len(books)), remote: make(map[string]map[string]model.BookMarks)}
	count := 0
	for _, b := range books {
		idx.books[b.BookID] = b
		if b.Type != model.TypeBooksGroup {
			count++
		}
	}
	var shelves []model.StoreBookInfo
	var children model.BookInfos
	order := getShelfSortBy(c)
	if parent == "" {
		shelves, err = store.TopShelves(books, order)
		if err != nil {
			logger.Errorf(locale.GetString("err_getbookshelf_error"), err)
		}
		if keyword != "" {
			shelves = filterStoreBookInfosByKeyword(shelves, keyword)
			count = countStoreBookInfos(shelves)
		}
	} else {
		group := idx.books[parent]
		if group == nil || len(group.ChildBooksID) == 0 {
			return renderShelfNotFound(c)
		}
		for _, id := range group.ChildBooksID {
			b := idx.books[id]
			if b == nil {
				return renderShelfNotFound(c)
			}
			children = append(children, b.BookInfo)
		}
		children = filterBookInfosByKeyword(children, keyword)
		children.SortBooks(order, books...)
		if keyword != "" {
			count = len(children)
		}
	}
	return common.RenderHTML(c, common.Html(c, ShelfPage(c, count, shelves, children, idx), []string{"static/js/shelf.js"}))
}

// getShelfSortBy 获取书架排序方式（与原书架页面保持一致）。
func getShelfSortBy(c echo.Context) string {
	if assets.IsWailsWebViewRequest(c.Request()) {
		if sortBy := c.QueryParam("sort_by"); sortBy != "" {
			return sortBy
		}
	}
	sortBy := "default"
	sortBookBy, err := c.Cookie("ShelfSortBy")
	if err == nil {
		sortBy = sortBookBy.Value
	}
	return sortBy
}

// renderShelfNotFound 统一渲染 404 页面，复用 ShelfHandler 的行为。
func renderShelfNotFound(c echo.Context) error {
	indexHtml := common.Html(
		c,
		error_page.NotFound404(c),
		[]string{},
	)
	return common.RenderHTML(c, indexHtml)
}

// filterStoreBookInfosByKeyword 在顶层书架中按标题过滤。
func filterStoreBookInfosByKeyword(storeBookInfos []model.StoreBookInfo, keyword string) []model.StoreBookInfo {
	// 搜索关键词规范化：去除首尾空格并转换为小写，确保搜索不受大小写和多余空格影响。
	normalized := normalizeSearchKeyword(keyword)
	if normalized == "" {
		return storeBookInfos
	}
	// 过滤书架列表，保留至少有一个子书籍标题匹配关键词的书架。
	filteredStoreBookInfos := make([]model.StoreBookInfo, 0, len(storeBookInfos))
	for _, shelf := range storeBookInfos {
		filteredBooks := filterBookInfosByKeyword(shelf.BookInfos, normalized)
		if len(filteredBooks) == 0 {
			continue
		}
		shelf.BookInfos = filteredBooks
		// 搜索结果中显示命中条目数量，而不是原始总数。
		shelf.ChildBookNum = len(filteredBooks)
		filteredStoreBookInfos = append(filteredStoreBookInfos, shelf)
	}
	return filteredStoreBookInfos
}

// filterBookInfosByKeyword 在书籍列表中按标题过滤。
func filterBookInfosByKeyword(bookInfos model.BookInfos, keyword string) model.BookInfos {
	normalized := normalizeSearchKeyword(keyword)
	if normalized == "" {
		return bookInfos
	}

	filtered := make(model.BookInfos, 0, len(bookInfos))
	for _, book := range bookInfos {
		if strings.Contains(strings.ToLower(book.Title), normalized) {
			filtered = append(filtered, book)
		}
	}
	return filtered
}

func normalizeSearchKeyword(keyword string) string {
	return strings.ToLower(strings.TrimSpace(keyword))
}

func countStoreBookInfos(storeBookInfos []model.StoreBookInfo) int {
	total := 0
	for _, shelf := range storeBookInfos {
		total += len(shelf.BookInfos)
	}
	return total
}

// getShelfParentID 获取当前书架上下文中的父级书籍 ID。
// 优先使用路径参数 /shelf/:id，其次读取 /search?parent=xxx。
func getShelfParentID(c echo.Context) string {
	pathParentID := strings.TrimSpace(c.Param("id"))
	if pathParentID != "" {
		return pathParentID
	}
	return strings.TrimSpace(c.QueryParam("parent"))
}

func isShelfSearchPage(c echo.Context) bool {
	return config.StripBasePath(c.Path()) == "/search"
}

// getShelfHeaderTitle 根据当前页面上下文生成标题文本。
func getShelfHeaderTitle(c echo.Context, nowBookNum int, storeBookInfos []model.StoreBookInfo, childBookInfos []model.BookInfo) string {
	if !isShelfSearchPage(c) {
		return common.GetPageTitle(c.Param("id"), nowBookNum, storeBookInfos, childBookInfos)
	}
	keyword := strings.TrimSpace(c.QueryParam("keyword"))
	if keyword == "" {
		return fmt.Sprintf(locale.GetString("search_result_title"), nowBookNum)
	}
	return fmt.Sprintf(locale.GetString("search_result_title_with_keyword"), keyword, nowBookNum)
}

func shouldShowShelfReturnIcon(c echo.Context) bool {
	return getShelfParentID(c) != "" || isShelfSearchPage(c)
}

func getShelfReturnURL(c echo.Context) string {
	if isShelfSearchPage(c) {
		parentID := getShelfParentID(c)
		if parentID != "" {
			return config.PrefixPath("/shelf/" + parentID)
		}
		return config.PrefixPath("/")
	}
	return common.GetReturnUrl(c.Param("id"))
}

func generateReadURL(book model.BookInfo, lastReadPage int) string {
	remoteStoreArg := "undefined"
	if book.RemoteStoreKey != "" {
		remoteStoreArg = fmt.Sprintf("%q", book.RemoteStoreKey)
	}
	// 如果是书籍组，就跳转到子书架
	if book.Type == model.TypeBooksGroup {
		shelfURL := config.PrefixPath("/shelf/" + book.BookID)
		if book.RemoteStoreKey != "" {
			shelfURL += "?remote_store=" + url.QueryEscape(book.RemoteStoreKey)
		}
		return fmt.Sprintf("%q", shelfURL)
	}
	// 如果是视频、音频，跳转到播放器页面
	if book.Type == model.TypeVideo || book.Type == model.TypeAudio {
		playerURL := config.PrefixPath("/player/" + book.BookID)
		if book.RemoteStoreKey != "" {
			playerURL += "?remote_store=" + url.QueryEscape(book.RemoteStoreKey)
		}
		return fmt.Sprintf("%q", playerURL)
	}
	// 如果是 HTML、未知文件，就在新窗口打开原始文件
	if book.Type == model.TypeHTML || book.Type == model.TypeUnknownFile {
		rawURL := config.PrefixPath("/api/raw/" + book.BookID + "/" + url.QueryEscape(book.Title))
		if book.RemoteStoreKey != "" {
			rawURL += "?remote_store=" + url.QueryEscape(book.RemoteStoreKey)
		}
		return fmt.Sprintf("%q", rawURL)
	}
	// 其他情况，跳转到阅读页面，类似 /scroll/4cTOjFm?page=1
	return fmt.Sprintf("$store.global.getReadURL(\"%s\",%d,%s)", book.BookID, lastReadPage, remoteStoreArg)
}
