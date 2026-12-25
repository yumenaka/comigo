package settings

import (
	"bytes"
	"context"
	"encoding/base64"
	"errors"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"runtime"
	"strings"
	"sync/atomic"
	"testing"
	"time"

	"github.com/labstack/echo/v4"
	"github.com/yumenaka/comigo/config"
	"github.com/yumenaka/comigo/model"
	"github.com/yumenaka/comigo/tools/sse_hub"
)

// macOS 不渲染开机启动控件及脚本；其他平台的控件遵守只读模式。
func TestServerPanelAutostart(t *testing.T) {
	old := config.CopyCfg()
	t.Cleanup(func() { *config.GetCfg() = old })
	for _, readOnly := range []bool{true, false} {
		config.GetCfg().ReadOnlyMode = readOnly
		var output bytes.Buffer
		if err := ServerPanel().Render(context.Background(), &output); err != nil {
			t.Fatal(err)
		}
		body := output.String()
		if runtime.GOOS == "darwin" {
			if strings.Contains(body, "autostart") || strings.Contains(body, "comigoAutostart") {
				t.Fatal("macOS 不应渲染开机启动控件或脚本")
			}
			continue
		}
		if strings.Count(body, `id="autostart"`) != 1 {
			t.Fatal("service panel must contain one autostart switch")
		}
		_, fieldset, found := strings.Cut(body, `<fieldset id="autostartConfig"`)
		fieldset, _, _ = strings.Cut(fieldset, ">")
		if !found || strings.Contains(fieldset, "disabled") != readOnly {
			t.Fatal("autostart fieldset must respect read-only mode")
		}
	}
}

// 提供设置页书库计数测试所需的最小内存书库。
type storeBookCountsTestStore struct {
	model.StoreInterface

	books         map[string]*model.Book
	deleteCalls   int
	generateCalls int
}

func (s *storeBookCountsTestStore) StoreBook(b *model.Book) error {
	s.books[b.BookID] = b
	return nil
}

func (s *storeBookCountsTestStore) GetBook(id string) (*model.Book, error) {
	if b, ok := s.books[id]; ok {
		return b, nil
	}
	return nil, errors.New("book not found")
}

func (s *storeBookCountsTestStore) DeleteBook(id string) error {
	s.deleteCalls++
	delete(s.books, id)
	return nil
}

func (s *storeBookCountsTestStore) ListBooks() ([]*model.Book, error) {
	books := make([]*model.Book, 0, len(s.books))
	for _, book := range s.books {
		books = append(books, book)
	}
	return books, nil
}

func (s *storeBookCountsTestStore) GenerateBookGroup() error {
	s.generateCalls++
	return nil
}

func (s *storeBookCountsTestStore) StoreBookMark(mark *model.BookMark) error { return nil }

func (s *storeBookCountsTestStore) GetBookMarks(bookID string) (*model.BookMarks, error) {
	marks := model.BookMarks{}
	return &marks, nil
}

func (s *storeBookCountsTestStore) DeleteBookMark(bookID string, markType model.MarkType, pageIndex int) error {
	return nil
}

// 统计已索引书籍时不得因源文件离线而删除索引。
func TestGetStoreBookCountsPreservesOfflineBooks(t *testing.T) {
	oldCfg := config.CopyCfg()
	t.Cleanup(func() {
		*config.GetCfg() = oldCfg
	})
	oldStore := model.IStore
	t.Cleanup(func() {
		model.IStore = oldStore
	})

	storeDir := t.TempDir()
	existingPath := filepath.Join(storeDir, "exists.zip")
	if err := os.WriteFile(existingPath, []byte("zip"), 0o644); err != nil {
		t.Fatalf("write fixture: %v", err)
	}
	missingPath := filepath.Join(storeDir, "missing.zip")
	config.GetCfg().StoreUrls = []string{storeDir}

	testStore := &storeBookCountsTestStore{books: map[string]*model.Book{
		"existing": {
			BookInfo: model.BookInfo{
				BookID:   "existing",
				BookPath: existingPath,
				StoreUrl: storeDir,
				Type:     model.TypeZip,
			},
		},
		"missing": {
			BookInfo: model.BookInfo{
				BookID:   "missing",
				BookPath: missingPath,
				StoreUrl: storeDir,
				Type:     model.TypeZip,
			},
		},
	}}
	model.IStore = testStore

	counts := GetStoreBookCounts()
	if got := counts[storeBookCountKey(storeDir)]; got != 2 {
		t.Fatalf("store count = %d, want 2 including offline book", got)
	}
	if testStore.deleteCalls != 0 {
		t.Fatalf("DeleteBook calls = %d, want 0", testStore.deleteCalls)
	}
}

// 验证重新扫描能正确计算被移除的书籍数量。
func TestRescanBookDeltaReportsRemovedBooks(t *testing.T) {
	newBooksCount, removedBooksCount := rescanBookDelta(5, 3)
	if newBooksCount != 0 || removedBooksCount != 2 {
		t.Fatalf("delta = new %d removed %d, want new 0 removed 2", newBooksCount, removedBooksCount)
	}
}

// 验证单个书库计数只统计目标书库内的真实书籍。
func TestGetStoreRealBookCountOnlyCountsTargetStore(t *testing.T) {
	oldStore := model.IStore
	t.Cleanup(func() {
		model.IStore = oldStore
	})

	storeDir := t.TempDir()
	otherStoreDir := t.TempDir()
	model.IStore = &storeBookCountsTestStore{books: map[string]*model.Book{
		"target": {
			BookInfo: model.BookInfo{
				BookID:   "target",
				StoreUrl: storeDir,
				Type:     model.TypeZip,
			},
		},
		"group": {
			BookInfo: model.BookInfo{
				BookID:   "group",
				StoreUrl: storeDir,
				Type:     model.TypeBooksGroup,
			},
		},
		"other": {
			BookInfo: model.BookInfo{
				BookID:   "other",
				StoreUrl: otherStoreDir,
				Type:     model.TypeZip,
			},
		},
	}}

	if got := getStoreRealBookCount(storeDir); got != 1 {
		t.Fatalf("target store count = %d, want 1", got)
	}
}

// 验证 Wails 环境可显示系统目录选择入口。
func TestStoreConfigRendersWailsFolderPicker(t *testing.T) {
	var html bytes.Buffer
	if err := StoreConfig("StoreUrls", nil, "StoreUrls_Description", nil, false, false).Render(context.Background(), &html); err != nil {
		t.Fatalf("render StoreConfig: %v", err)
	}
	text := html.String()
	for _, want := range []string{
		`x-show="$store.global.wailsBook"`,
		`selectStoreFolder`,
		`/api/wails/select-directory`,
		`wails_android_directory_picker_unsupported`,
	} {
		if !strings.Contains(text, want) {
			t.Fatalf("StoreConfig missing %q in %s", want, text)
		}
	}
}

// TestGenericConfigEndpointsOnlyAllowRenderedFields 防止通用反射接口修改未在设置页开放的字段。
func TestGenericConfigEndpointsOnlyAllowRenderedFields(t *testing.T) {
	e := echo.New()
	for _, test := range []struct {
		name  string
		field string
		body  string
	}{
		{name: "password", field: "Password", body: `{"name":"Password","value":"changed"}`},
		{name: "oversized port", field: "Port", body: `{"value":70000}`},
		{name: "missing", field: "Debug", body: `{}`},
		{name: "wrong type", field: "Debug", body: `{"value":0}`},
	} {
		t.Run(test.name, func(t *testing.T) {
			req := httptest.NewRequest(http.MethodPost, "/api/config", strings.NewReader(test.body))
			req.Header.Set(echo.HeaderContentType, echo.MIMEApplicationJSON)
			ctx := e.NewContext(req, httptest.NewRecorder())
			ctx.SetParamNames("name")
			ctx.SetParamValues(test.field)
			if err := UpdateValueConfigHandler(ctx); err == nil {
				t.Fatal("unexposed config field should be rejected")
			}
		})
	}
	if err := validateArrayConfigName("EnabledPluginList"); err == nil {
		t.Fatal("generic array API should not edit EnabledPluginList")
	}
}

// 版本低于支持下限时明确拒绝添加，错误同时给出远端版本和要求的版本。
func TestRemoteComigoVersionRejectsUnsupported(t *testing.T) {
	server := newServerInfoTestServer(t, `{"Version":"v1.3.9"}`)
	err := checkRemoteComigoVersion(server.URL)
	if err == nil || !strings.Contains(err.Error(), "v1.3.9") || !strings.Contains(err.Error(), config.GetMinSupportedVersion()) {
		t.Fatalf("unsupported version error: %v", err)
	}
	// 拒绝必须发生在配置持久化之前。
	before := config.CopyCfg()
	if _, _, err := doAddStoreURL(server.URL); err == nil {
		t.Fatal("unsupported remote accepted")
	}
	if strings.Join(config.GetCfg().StoreUrls, "\x00") != strings.Join(before.StoreUrls, "\x00") {
		t.Fatal("unsupported remote changed libraries")
	}
	response := storeOperationError(err, "err_add_config_failed").(*echo.HTTPError)
	if response.Code != http.StatusBadRequest || response.Message != err.Error() {
		t.Fatalf("version message hidden: %v", response)
	}
}

// 支持下限及更新版本均可接入，不要求远端与本机版本完全相同。
func TestRemoteComigoVersionAllowsSupported(t *testing.T) {
	for _, version := range []string{config.GetMinSupportedVersion(), "v99.0.0"} {
		server := newServerInfoTestServer(t, `{"Version":"`+version+`"}`)
		if err := checkRemoteComigoVersion(server.URL); err != nil {
			t.Fatal(err)
		}
	}
}

// 创建只响应 /api/server 的测试服务器。
func newServerInfoTestServer(t *testing.T, body string) *httptest.Server {
	t.Helper()
	server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.URL.Path != "/api/server" {
			http.NotFound(w, r)
			return
		}
		_, _ = w.Write([]byte(body))
	}))
	t.Cleanup(server.Close)
	return server
}

// 验证没有 CLI 广播的嵌入式模式也会在凭据变化时关闭旧 SSE 连接。
func TestCredentialChangeClosesEmbeddedConnections(t *testing.T) {
	oldHub, oldBroadcast := sse_hub.MessageHub, RestartWebServerBroadcast
	defer func() { sse_hub.MessageHub = oldHub; RestartWebServerBroadcast = oldBroadcast }()
	sse_hub.MessageHub = sse_hub.NewHub()
	RestartWebServerBroadcast = nil
	events := make(chan sse_hub.Event, 1)
	sse_hub.MessageHub.Add("test", events)
	old := config.CopyCfg()
	next := old
	next.Password = old.Password + "changed"
	beforeConfigUpdate(old, &next)
	select {
	case _, ok := <-events:
		if ok {
			t.Fatal("旧连接未关闭")
		}
	default:
		t.Fatal("旧连接未关闭")
	}
}

// 网页标量设置落盘失败时保留旧快照，不发出成功响应。
func TestSettingsSaveFailureKeepsSnapshot(t *testing.T) {
	old := config.CopyCfg()
	t.Cleanup(func() { config.ReplaceConfig(old) })
	next := config.CopyCfg()
	next.ReadOnlyMode = false
	next.TemporaryReaderMode = false
	next.ConfigFile = t.TempDir()
	next.Debug = false
	config.ReplaceConfig(next)
	e := echo.New()
	e.PUT("/configs/:name", UpdateValueConfigHandler)
	req := httptest.NewRequest(http.MethodPut, "/configs/Debug", strings.NewReader(`{"value":true}`))
	req.Header.Set(echo.HeaderContentType, echo.MIMEApplicationJSON)
	rec := httptest.NewRecorder()
	e.ServeHTTP(rec, req)
	if rec.Code < 400 || config.GetCfg().Debug {
		t.Fatalf("status=%d debug=%v", rec.Code, config.GetCfg().Debug)
	}
}

// 事务自身必须拒绝只读配置，不能依赖请求进入时的检查。
func TestChangeSettingsChecksReadOnly(t *testing.T) {
	old := config.CopyCfg()
	t.Cleanup(func() { config.ReplaceConfig(old) })
	next := config.CopyCfg()
	next.ReadOnlyMode = true
	config.ReplaceConfig(next)
	called := false
	_, err := changeSettings(func(*config.Config) error { called = true; return nil })
	if !errors.Is(err, echo.ErrForbidden) || called {
		t.Fatalf("只读写入未被拒绝: err=%v called=%v", err, called)
	}
}

// 列举书籍失败时不能提前移除书库配置。
type failingListStore struct{ model.StoreInterface }

func (*failingListStore) ListBooks() ([]*model.Book, error) { return nil, errors.New("list failed") }

func TestDeleteStoreListFailureKeepsConfig(t *testing.T) {
	old := config.CopyCfg()
	oldStore := model.IStore
	t.Cleanup(func() { config.ReplaceConfig(old); model.IStore = oldStore })
	next := config.CopyCfg()
	next.ReadOnlyMode = false
	next.TemporaryReaderMode = true
	next.StoreUrls = []string{t.TempDir()}
	config.ReplaceConfig(next)
	model.IStore = &failingListStore{}
	e := echo.New()
	e.DELETE("/stores/:id", DeleteStoreHandler)
	id := base64.RawURLEncoding.EncodeToString([]byte(next.StoreUrls[0]))
	rec := httptest.NewRecorder()
	e.ServeHTTP(rec, httptest.NewRequest(http.MethodDelete, "/stores/"+id, nil))
	if rec.Code != http.StatusInternalServerError || len(config.GetCfg().StoreUrls) != 1 {
		t.Fatalf("读取失败丢失书库配置: status=%d stores=%v", rec.Code, config.GetCfg().StoreUrls)
	}
}

// 空书库每轮重扫只调用一次书组重建。
type rescanCounter struct {
	model.StoreInterface
	scans atomic.Int32
}

func (s *rescanCounter) GenerateBookGroup() error { s.scans.Add(1); return nil }

// 连续修改端口和图片门槛只触发一次重扫，false 和零值也能保存。
func TestScalarChangesApplyOnce(t *testing.T) {
	old, store, signal := config.CopyCfg(), model.IStore, RestartWebServerBroadcast
	t.Cleanup(func() { config.ReplaceConfig(old); model.IStore = store; RestartWebServerBroadcast = signal })
	next := config.CopyCfg()
	next.ConfigFile = filepath.Join(t.TempDir(), "config.toml")
	next.ReadOnlyMode, next.TemporaryReaderMode = false, false
	next.StoreUrls = nil
	next.Port, next.MinImageNum, next.UseCache = 3211, 2, true
	config.ReplaceConfig(next)
	counter := &rescanCounter{}
	model.IStore = counter
	ch := make(chan string, 2)
	RestartWebServerBroadcast = &ch
	e := echo.New()
	e.PUT("/configs/:name", UpdateValueConfigHandler)
	for _, test := range [][2]string{{"Port", "3212"}, {"MinImageNum", "0"}, {"UseCache", "false"}} {
		req := httptest.NewRequest(http.MethodPut, "/configs/"+test[0], strings.NewReader(`{"value":`+test[1]+`}`))
		req.Header.Set(echo.HeaderContentType, echo.MIMEApplicationJSON)
		rec := httptest.NewRecorder()
		e.ServeHTTP(rec, req)
		if rec.Code != 200 || !strings.Contains(rec.Body.String(), `"value":`+test[1]) {
			t.Fatal(test, rec.Code, rec.Body.String())
		}
	}
	select {
	case s := <-ch:
		if s != "restart_web_server" {
			t.Fatal(s)
		}
	case <-time.After(3 * time.Second):
		t.Fatal("未收到重启通知")
	}
	if counter.scans.Load() != 1 || config.GetCfg().UseCache || config.GetCfg().MinImageNum != 0 {
		t.Fatal(counter.scans.Load())
	}
}
