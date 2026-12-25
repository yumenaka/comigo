package epub

import (
	"net/http"
	"net/http/httptest"
	"path/filepath"
	"strings"
	"testing"

	"github.com/labstack/echo/v4"
	"github.com/yumenaka/comigo/config"
	"github.com/yumenaka/comigo/model"
	"github.com/yumenaka/comigo/store"
	"github.com/yumenaka/comigo/templ/pages/flip"
	"github.com/yumenaka/comigo/templ/pages/scroll"
)

// EPUB 页面复用原文件接口，支持基础路径，且不载入漫画脚本或暴露磁盘路径。
func TestPageUsesIndependentReader(t *testing.T) {
	oldStore, oldCfg := model.IStore, config.CopyCfg()
	t.Cleanup(func() { model.IStore = oldStore; config.ReplaceConfig(oldCfg) })
	model.IStore = &store.StoreInRam{}
	cfg := oldCfg
	cfg.StoreUrls = []string{t.TempDir()}
	cfg.ConfigFile = filepath.Join(t.TempDir(), "config.toml")
	cfg.BasePath = "/comics"
	config.ReplaceConfig(cfg)
	if err := model.IStore.StoreBook(&model.Book{BookInfo: model.BookInfo{StoreUrl: cfg.StoreUrls[0], BookID: "text", Title: "Text.epub", Type: model.TypeEpub, BookPath: "/private/library/Text.epub"}}); err != nil {
		t.Fatal(err)
	}
	e := echo.New()
	e.GET("/comics/epub", PageHandler)
	e.GET("/comics/epub/:id", PageHandler)
	for _, path := range []string{"/comics/epub", "/comics/epub/text"} {
		rec := httptest.NewRecorder()
		e.ServeHTTP(rec, httptest.NewRequest(http.MethodGet, path, nil))
		body := rec.Body.String()
		if rec.Code != http.StatusOK || !strings.Contains(body, "/comics/assets/static/js/epub_reader.js") {
			t.Fatalf("%s: status=%d", path, rec.Code)
		}
		for _, forbidden := range []string{"static/js/reader.js", "wasm_exec.js", "/private/library/"} {
			if strings.Contains(body, forbidden) {
				t.Fatalf("EPUB 页面包含 %s", forbidden)
			}
		}
		if path == "/comics/epub/text" && !strings.Contains(body, `data-source="/comics/api/raw/text/Text.epub"`) {
			t.Fatal("未复用原文件接口")
		}
	}
	rec := httptest.NewRecorder()
	e.ServeHTTP(rec, httptest.NewRequest(http.MethodGet, "/comics/epub/missing", nil))
	if rec.Code != http.StatusNotFound {
		t.Fatalf("不存在的书: %d", rec.Code)
	}
}

// 两种漫画模式都只提供手动入口，纯文字书也不能自动加载 epub.js。
func TestComicReaderEPUBLink(t *testing.T) {
	oldStore, oldCfg := model.IStore, config.CopyCfg()
	t.Cleanup(func() { model.IStore = oldStore; config.ReplaceConfig(oldCfg) })
	model.IStore = &store.StoreInRam{}
	cfg := oldCfg
	cfg.StoreUrls = []string{t.TempDir()}
	cfg.ConfigFile = filepath.Join(t.TempDir(), "config.toml")
	cfg.BasePath = "/comics"
	config.ReplaceConfig(cfg)
	e := echo.New()
	e.GET("/comics/flip/:id", flip.FlipModeHandler)
	e.GET("/comics/scroll/:id", scroll.ScrollModeHandler)
	for _, id := range []string{"comic", "text"} {
		book := &model.Book{BookInfo: model.BookInfo{StoreUrl: cfg.StoreUrls[0], BookID: id, Type: model.TypeEpub, Title: id + ".epub", RemoteStoreKey: "a+b"}}
		if id == "comic" {
			book.PageInfos = model.PageInfos{{Name: "cover.jpg"}}
			book.PageCount = 1
		}
		if err := model.IStore.StoreBook(book); err != nil {
			t.Fatal(err)
		}
		for _, mode := range []string{"flip", "scroll"} {
			path := "/comics/" + mode + "/" + id
			rec := httptest.NewRecorder()
			e.ServeHTTP(rec, httptest.NewRequest(http.MethodGet, path, nil))
			body := rec.Body.String()
			if rec.Code != http.StatusOK || strings.Contains(body, "epub.min.js") || !strings.Contains(body, `href="/comics/epub/`+id+`?remote_store=a%2Bb"`) {
				t.Fatalf("%s: 状态码 %d 或 EPUB 入口错误", path, rec.Code)
			}
			if strings.Contains(body, "static/js/"+mode+".js") != (id == "comic") {
				t.Fatalf("%s: 漫画脚本加载错误", path)
			}
		}
	}
}
