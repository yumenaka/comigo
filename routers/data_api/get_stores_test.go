package data_api

import (
	"encoding/base64"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"path/filepath"
	"testing"

	"github.com/labstack/echo/v4"
	"github.com/yumenaka/comigo/config"
	"github.com/yumenaka/comigo/model"
	"github.com/yumenaka/comigo/sqlc"
	"github.com/yumenaka/comigo/store"
)

// 验证书库 ID 必须来自配置，详情只含目标书库；远程路径不伪装成本地目录。
func TestStoreResourceScope(t *testing.T) {
	for _, backend := range []string{"json", "sqlite"} {
		t.Run(backend, func(t *testing.T) { testStoreResource(t, backend) })
	}
}

// 两种存储的书库详情都必须保留原有页面和书签。
func testStoreResource(t *testing.T, backend string) {
	oldConfig, oldStore := config.CopyCfg(), model.IStore
	defer func() { config.ReplaceConfig(oldConfig); model.IStore = oldStore }()
	local, other := t.TempDir(), t.TempDir()
	remote := "https://example.invalid/library"
	dir := t.TempDir()
	cfg := config.CopyCfg()
	cfg.ConfigFile = filepath.Join(dir, "config.toml")
	cfg.StoreUrls = []string{local, remote}
	cfg.EnableDatabase = backend == "sqlite"
	config.ReplaceConfig(cfg)
	model.IStore = &store.StoreInRam{}
	if cfg.EnableDatabase {
		if err := sqlc.OpenDatabase(sqlc.DBOptions{Type: "sqlite", ConfigDir: dir}); err != nil {
			t.Fatal(err)
		}
		defer sqlc.CloseDatabase()
		model.IStore = sqlc.DbStore
	}
	for _, info := range []model.BookInfo{
		{BookID: "first", StoreUrl: local, Type: model.TypeZip},
		{BookID: "second", StoreUrl: other, Type: model.TypeZip},
	} {
		if err := model.IStore.StoreBook(&model.Book{BookInfo: info, PageInfos: model.PageInfos{{Name: "1.jpg", PageNum: 1}}, BookMarks: model.BookMarks{{BookID: info.BookID, PageIndex: 1, Type: model.AutoMark}}}); err != nil {
			t.Fatal(err)
		}
	}
	id := base64.RawURLEncoding.EncodeToString([]byte(local + "/."))
	if _, err := StoreURLFromID(base64.RawURLEncoding.EncodeToString([]byte(other))); err != echo.ErrNotFound {
		t.Fatalf("unconfigured store: %v", err)
	}
	e := echo.New()
	rec := httptest.NewRecorder()
	ctx := e.NewContext(httptest.NewRequest(http.MethodGet, "/api/stores/"+id, nil), rec)
	ctx.SetParamNames("id")
	ctx.SetParamValues(id)
	if err := GetStore(ctx); err != nil {
		t.Fatal(err)
	}
	var body struct {
		Store StoreInfo    `json:"store"`
		Books []model.Book `json:"books"`
	}
	if err := json.Unmarshal(rec.Body.Bytes(), &body); err != nil {
		t.Fatal(err)
	}
	if body.Store.BookCount != 1 || len(body.Books) != 1 || body.Books[0].BookID != "first" || len(body.Books[0].PageInfos) != 1 || len(body.Books[0].BookMarks) != 1 {
		t.Fatalf("unexpected scope: %s", rec.Body.String())
	}
	// 配置以外的记录不出现在书目中，也不得由读取请求删除。
	rec = httptest.NewRecorder()
	if err := GetBooks(e.NewContext(httptest.NewRequest(http.MethodGet, "/api/books", nil), rec)); err != nil {
		t.Fatal(err)
	}
	if err := json.Unmarshal(rec.Body.Bytes(), &body); err != nil || len(body.Books) != 1 || body.Books[0].BookID != "first" {
		t.Fatal(rec.Body.String(), err)
	}
	if n := model.GetAllBooksNumber(); n != 1 {
		t.Errorf("可见书籍数 = %d", n)
	}
	rec = httptest.NewRecorder()
	ctx = e.NewContext(httptest.NewRequest(http.MethodGet, "/api/books/second", nil), rec)
	ctx.SetParamNames("id")
	ctx.SetParamValues("second")
	if err := GetBook(ctx); err != nil || rec.Code != http.StatusNotFound {
		t.Errorf("仍可按 ID 读取移出配置的书籍：%d %v", rec.Code, err)
	}
	if _, err := model.IStore.GetBook("second"); err != nil {
		t.Fatal(err)
	}
	info := storeInfo(remote, nil)
	if !info.Remote || info.URL != remote || info.Exists != nil {
		t.Fatalf("remote store: %+v", info)
	}
}
