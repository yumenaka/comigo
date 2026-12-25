package scroll

import (
	"net/http"
	"net/url"
	"strconv"

	"github.com/labstack/echo/v4"
	"github.com/yumenaka/comigo/assets"
	"github.com/yumenaka/comigo/assets/locale"
	"github.com/yumenaka/comigo/config"
	"github.com/yumenaka/comigo/model"
	"github.com/yumenaka/comigo/templ/common"
	"github.com/yumenaka/comigo/templ/pages/error_page"
	"github.com/yumenaka/comigo/tools/comigo_remote"
	"github.com/yumenaka/comigo/tools/logger"
)

const (
	scrollLoadModeInfinite = "infinite"
	scrollLoadModePaged    = "paged"
	defaultScrollPageLimit = 32
	maxScrollPageLimit     = 512
)

// ScrollModeHandler 阅读界面（卷轴阅读）
func ScrollModeHandler(c echo.Context) error {
	// 图片排序方式
	sortBy := ""
	if assets.IsWailsWebViewRequest(c.Request()) {
		sortBy = c.QueryParam("sort_by")
	}
	if sortBy == "" {
		sortBy = "default"
		sortBookBy, err := c.Cookie("ScrollSortBy")
		if err == nil {
			// c.Cookie("key") 没找到，那么就会取到空值（nil），
			// 没处判断就直接访问 .Value 属性，会导致空指针引用错误。
			sortBy = sortBookBy.Value
		}
	}
	// 读取url参数，获取书籍ID
	bookID := c.Param("id")
	var book *model.Book
	if remoteBook, ok, remoteErr := comigo_remote.ResolveBook(config.GetCfg().StoreUrls, c.QueryParam(comigo_remote.RemoteStoreQuery), bookID, sortBy, config.GetCfg().TimeoutLimitForScan); ok {
		if remoteErr != nil {
			logger.Infof(locale.GetString("log_getbook_error_scroll"), remoteErr)
			return renderScrollNotFound(c)
		}
		book = remoteBook
	} else {
		var err error
		book, err = model.GetShelfBook(bookID)
		if err != nil {
			logger.Infof(locale.GetString("log_getbook_error_scroll"), err)
			return renderScrollNotFound(c)
		}
	}
	if book == nil {
		return renderScrollNotFound(c)
	}
	// 纯文字书没有可供漫画阅读器加载的图片，由用户手动打开排版页。
	if book.Type == model.TypeEpub && len(book.PageInfos) == 0 {
		return common.RenderHTML(c, common.HtmlWithTitle(c, book.Title, common.TextEPUB(book), nil))
	}
	// HTML 单文件书籍直接返回源文件，避免卷轴模板包裹后破坏原页面结构和脚本。
	if book.Type == model.TypeHTML {
		return c.Redirect(http.StatusTemporaryRedirect, common.RawBookURL(book))
	}
	book = book.CloneForView()
	book.SortPages(sortBy)
	loadMode := parseScrollLoadMode(c)
	pageLimit := parseScrollPageLimit(c)
	pagedIndex := parseScrollPageIndex(c, loadMode, pageLimit)
	if loadMode == scrollLoadModePaged && pagedIndex > scrollTotalPages(book, pageLimit) {
		pagedIndex = scrollTotalPages(book, pageLimit)
	}

	// 定义模板主体内容。
	scrollPage := ScrollPage(c, book, loadMode, pagedIndex, pageLimit)
	// 拼接页面
	indexHtml := common.HtmlWithTitle(c, book.Title, scrollPage, // define body content
		[]string{
			"static/js/ws_sync.js",
			"static/js/flip_modules/interaction_utils.js",
			"static/js/scroll.js",
		},
	)
	// 渲染页面
	return common.RenderHTML(c, indexHtml)
}

func renderScrollNotFound(c echo.Context) error {
	indexHtml := common.Html(
		c,
		error_page.NotFound404(c),
		[]string{},
	)
	return common.RenderHTML(c, indexHtml)
}

func parseScrollLoadMode(c echo.Context) string {
	// page 是所有阅读模式共用的精确书页，limit 表示卷轴分页加载。
	if c.QueryParam("limit") != "" {
		return scrollLoadModePaged
	}
	return scrollLoadModeInfinite
}

func parseScrollPageLimit(c echo.Context) int {
	limit, err := strconv.Atoi(c.QueryParam("limit"))
	if err != nil || limit < 1 {
		return defaultScrollPageLimit
	}
	if limit > maxScrollPageLimit {
		return maxScrollPageLimit
	}
	return limit
}

func parseScrollPageIndex(c echo.Context, loadMode string, pageLimit int) int {
	if loadMode != scrollLoadModePaged {
		return -1
	}
	page, err := strconv.Atoi(c.QueryParam("page"))
	if err != nil || page < 1 {
		return 1
	}
	return (page-1)/pageLimit + 1
}

func scrollTotalPages(book *model.Book, pageLimit int) int {
	if book == nil || pageLimit < 1 {
		return 1
	}
	total := (book.PageCount + pageLimit - 1) / pageLimit
	if total < 1 {
		return 1
	}
	return total
}

// 跳转用分页链接，page 始终保存目标分页块的第一张图片页码。
func getScrollPaginationURL(book *model.Book, page int, pageLimit int) string {
	// href="javascript:void(0)" 是“点了什么也不发生”的老式写法
	if page < 1 {
		return `javascript:showToast(i18next.t('hint_first_page'), 'warning');`
	}
	if page > scrollTotalPages(book, pageLimit) {
		return `javascript:showToast(i18next.t('hint_last_page'), 'warning')`
	}
	targetPage := (page-1)*pageLimit + 1
	readURL := config.PrefixPath(`/scroll/`+book.BookID) + `?page=` + strconv.Itoa(targetPage) + `&limit=` + strconv.Itoa(pageLimit)
	if book.RemoteStoreKey != "" {
		readURL += `&remote_store=` + url.QueryEscape(book.RemoteStoreKey)
	}
	return readURL
}
