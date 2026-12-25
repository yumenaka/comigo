package shelf

import (
	"bytes"
	"context"
	"encoding/base64"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	"github.com/labstack/echo/v4"
	"github.com/yumenaka/comigo/assets"
	"github.com/yumenaka/comigo/config"
	"github.com/yumenaka/comigo/model"
)

// 验证书籍卡片带有 Wails 右键菜单所需的数据属性。
func TestBookCardRendersWailsContextMenuHook(t *testing.T) {
	var html bytes.Buffer
	marks := model.BookMarks{}
	book := model.BookInfo{
		BookID:    "book-id",
		Title:     "book.zip",
		BookPath:  "/books/book.zip",
		Type:      model.TypeZip,
		PageCount: 1,
	}

	if err := BookCard(nil, book, marks, 0, 0).Render(context.Background(), &html); err != nil {
		t.Fatalf("render BookCard: %v", err)
	}
	if !strings.Contains(html.String(), "data-wails-book-card") {
		t.Fatalf("BookCard missing Wails context menu hook in %s", html.String())
	}
	if !strings.Contains(html.String(), `data-wails-book-id="book-id"`) {
		t.Fatalf("BookCard missing Wails book id in %s", html.String())
	}
	if !strings.Contains(html.String(), `data-wails-can-delete-source="true"`) {
		t.Fatalf("BookCard missing Wails delete flag in %s", html.String())
	}
}

// 验证 Wails 删除源文件入口不会暴露给不支持的书籍类型。
func TestBookCardRendersUnsupportedDeleteSourceType(t *testing.T) {
	var html bytes.Buffer
	book := model.BookInfo{
		BookID:   "dir-id",
		Title:    "dir",
		BookPath: "/books/dir",
		Type:     model.TypeDir,
	}

	if err := BookCard(nil, book, model.BookMarks{}, 0, 0).Render(context.Background(), &html); err != nil {
		t.Fatalf("render BookCard: %v", err)
	}
	if !strings.Contains(html.String(), `data-wails-can-delete-source="false"`) {
		t.Fatalf("BookCard should not allow deleting dir source in %s", html.String())
	}
}

// 验证书架标题区域会渲染重扫按钮。
func TestShelfHeaderTitleRendersRescanButton(t *testing.T) {
	var html bytes.Buffer

	if err := ShelfHeaderTitle("Library").Render(context.Background(), &html); err != nil {
		t.Fatalf("render ShelfHeaderTitle: %v", err)
	}
	rendered := html.String()
	for _, want := range []string{
		`@click.stop="window.ComiGoShelf?.rescanAllStores?.()"`,
		`:aria-label="i18next.t('rescan_all_stores')"`,
	} {
		if !strings.Contains(rendered, want) {
			t.Fatalf("ShelfHeaderTitle missing %q in %s", want, rendered)
		}
	}
}

// 验证书架主体会渲染当前书库的重扫入口。
func TestMainAreaRendersStoreRescanButton(t *testing.T) {
	e := echo.New()
	c := e.NewContext(httptest.NewRequest(http.MethodGet, "/", nil), httptest.NewRecorder())
	storeURL := "/books/manga"
	storeURLB64 := base64.RawURLEncoding.EncodeToString([]byte(storeURL))
	var html bytes.Buffer

	if err := MainArea(c, 1, []model.StoreBookInfo{{
		StoreUrl:     storeURL,
		DisplayName:  "Manga",
		ChildBookNum: 3,
	}}, nil, shelfIndex{}).Render(context.Background(), &html); err != nil {
		t.Fatalf("render MainArea: %v", err)
	}
	rendered := html.String()
	for _, want := range []string{
		`@click.stop="window.ComiGoShelf?.rescanStore?.(&#39;` + storeURLB64 + `&#39;)"`,
		`:aria-label="i18next.t('rescan_store')"`,
		`@click="showBook = !showBook"`,
	} {
		if !strings.Contains(rendered, want) {
			t.Fatalf("MainArea missing %q in %s", want, rendered)
		}
	}
}

// 验证普通网页环境优先使用 Cookie 中保存的书架排序方式。
func TestGetShelfSortByUsesCookieForNormalHTTP(t *testing.T) {
	e := echo.New()
	req := httptest.NewRequest(http.MethodGet, "/?sort_by=filesize_reverse", nil)
	req.RemoteAddr = "127.0.0.1:1234"
	req.AddCookie(&http.Cookie{Name: "ShelfSortBy", Value: "filename"})
	c := e.NewContext(req, httptest.NewRecorder())

	if got := getShelfSortBy(c); got != "filename" {
		t.Fatalf("getShelfSortBy() = %q, want cookie sort", got)
	}
}

// 验证 Wails WebView 下优先使用 URL 查询参数保存排序方式。
func TestGetShelfSortByOnlyPrefersQueryForWailsWebView(t *testing.T) {
	e := echo.New()
	req := httptest.NewRequest(http.MethodGet, "/?sort_by=filesize_reverse", nil)
	req.RemoteAddr = "192.0.2.1:1234"
	req.AddCookie(&http.Cookie{Name: "ShelfSortBy", Value: "filename"})
	c := e.NewContext(req, httptest.NewRecorder())

	want := "filename"
	if assets.IsWailsWebViewRequest(req) {
		want = "filesize_reverse"
	}
	if got := getShelfSortBy(c); got != want {
		t.Fatalf("getShelfSortBy() = %q, want %q", got, want)
	}
}

// 首屏封面不延迟，屏外封面使用浏览器懒加载，远程书库标识仍随请求传递。
func TestBookCardCoverLoading(t *testing.T) {
	book := model.BookInfo{BookID: "cover", Title: "Book", Type: model.TypeZip, RemoteStoreKey: "remote"}
	for _, index := range []int{0, 11, 12} {
		var html bytes.Buffer
		if err := BookCard(nil, book, nil, index, 0).Render(context.Background(), &html); err != nil {
			t.Fatal(err)
		}
		output := html.String()
		if strings.Contains(output, `loading="lazy"`) != (index >= 12) {
			t.Fatalf("cover %d has wrong lazy loading policy", index)
		}
		if strings.Contains(output, `fetchpriority="high"`) != (index == 0) {
			t.Fatalf("cover %d has wrong priority", index)
		}
		for _, want := range []string{`<img`, `width="128"`, `height="176"`, `remote_store=remote`} {
			if !strings.Contains(output, want) {
				t.Fatalf("cover missing %s", want)
			}
		}
	}
}

// EPUB 与 ZIP 共用阅读模式、续读页码和远程书库参数。
func TestEPUBUsesComicReadURL(t *testing.T) {
	book := model.BookInfo{BookID: "comic", RemoteStoreKey: "remote", Type: model.TypeZip}
	want := generateReadURL(book, 3)
	book.Type = model.TypeEpub
	if got := generateReadURL(book, 3); got != want {
		t.Fatalf("EPUB 阅读链接 %s，期望 %s", got, want)
	}
}

// 路径前缀不能让无结果的搜索页面误显示书库配置。
func TestEmptySearchWithBasePath(t *testing.T) {
	old := config.CopyCfg()
	defer config.ReplaceConfig(old)
	for _, prefix := range []string{"", "/review"} {
		cfg := config.CopyCfg()
		cfg.BasePath = prefix
		config.ReplaceConfig(cfg)
		c := echo.New().NewContext(httptest.NewRequest(http.MethodGet, prefix+"/search?keyword=missing", nil), httptest.NewRecorder())
		c.SetPath(prefix + "/search")
		var html bytes.Buffer
		if err := MainArea(c, 0, nil, nil, shelfIndex{}).Render(t.Context(), &html); err != nil {
			t.Fatal(err)
		}
		if !strings.Contains(html.String(), "search_no_result") || strings.Contains(html.String(), "no_books_library_path_notice") || !shouldShowShelfReturnIcon(c) || getShelfReturnURL(c) != prefix+"/" {
			t.Fatal(prefix, html.String())
		}
	}
}
