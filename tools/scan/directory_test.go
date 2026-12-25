package scan

import (
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"strings"
	"testing"
	"time"

	"github.com/yumenaka/comigo/config"
	"github.com/yumenaka/comigo/model"
	"github.com/yumenaka/comigo/sqlc"
	"github.com/yumenaka/comigo/store"
	"github.com/yumenaka/comigo/tools/comigo_remote"
	"github.com/yumenaka/comigo/tools/vfs"
)

// 提供扫描测试所需的最小配置实现。
type testCfgScan struct {
	excludePath       []string
	supportMediaType  []string
	supportFileType   []string
	maxScanDepth      int
	minImageNum       int
	timeoutLimitForSc int
}

func (c *testCfgScan) GetStoreUrls() []string         { return nil }
func (c *testCfgScan) GetMaxScanDepth() int           { return c.maxScanDepth }
func (c *testCfgScan) GetMinImageNum() int            { return c.minImageNum }
func (c *testCfgScan) GetTimeoutLimitForScan() int    { return c.timeoutLimitForSc }
func (c *testCfgScan) GetExcludePath() []string       { return c.excludePath }
func (c *testCfgScan) GetSupportMediaType() []string  { return c.supportMediaType }
func (c *testCfgScan) GetSupportFileType() []string   { return c.supportFileType }
func (c *testCfgScan) GetZipFileTextEncoding() string { return "utf-8" }
func (c *testCfgScan) GetDebug() bool                 { return false }

// 验证目录扫描只收集支持的文件。
// 这是防止初始化书库漏扫压缩包的回归用例。
func TestHandleDirectory_ShouldCollectSupportedFiles(t *testing.T) {
	tmp := t.TempDir()
	root := filepath.Join(tmp, "test")
	if err := os.MkdirAll(filepath.Join(root, "TestDir"), 0o755); err != nil {
		t.Fatalf("mkdir TestDir: %v", err)
	}
	if err := os.MkdirAll(filepath.Join(root, "TestDir 2"), 0o755); err != nil {
		t.Fatalf("mkdir TestDir 2: %v", err)
	}
	if err := os.MkdirAll(filepath.Join(root, "TestDir3"), 0o755); err != nil {
		t.Fatalf("mkdir TestDir3: %v", err)
	}
	// 放一个假的 zip 文件（不需要有效内容；这里只验证 HandleDirectory 是否能发现它）
	zipPath := filepath.Join(root, "TestDir", "a.zip")
	if err := os.WriteFile(zipPath, []byte("not-a-real-zip"), 0o644); err != nil {
		t.Fatalf("write a.zip: %v", err)
	}

	InitConfig(&testCfgScan{
		excludePath:       []string{},
		supportMediaType:  []string{".jpg", ".png", ".webp"},
		supportFileType:   []string{".zip", ".cbz", ".rar", ".cbr", ".tar", ".epub", ".pdf"},
		maxScanDepth:      -1,
		minImageNum:       1,
		timeoutLimitForSc: 0,
	})

	fs, err := vfs.NewLocalFS(root)
	if err != nil {
		t.Fatal(err)
	}
	_, foundFiles, err := HandleDirectoryVFS(fs, root, 0)
	if err != nil {
		t.Fatalf("HandleDirectory error: %v", err)
	}
	found := false
	for _, f := range foundFiles {
		if f.Path == zipPath {
			found = true
			break
		}
	}
	if !found {
		t.Fatalf("expected to find %s in foundFiles, but it was missing", zipPath)
	}
}

// 验证目录书籍会使用扫描阶段收集到的文件列表。
func TestBookFromLocalDirNodeUsesScannedFiles(t *testing.T) {
	tmp := t.TempDir()
	bookDir := filepath.Join(tmp, "book")
	if err := os.MkdirAll(bookDir, 0o755); err != nil {
		t.Fatalf("mkdir bookDir: %v", err)
	}

	oldStore := model.IStore
	model.IStore = &store.StoreInRam{}
	t.Cleanup(func() {
		model.IStore = oldStore
	})

	for _, name := range []string{"001.jpg", "archive.zip"} {
		if err := os.WriteFile(filepath.Join(bookDir, name), nil, 0600); err != nil {
			t.Fatal(err)
		}
	}
	InitConfig(&testCfgScan{
		supportMediaType: []string{".jpg"},
		supportFileType:  []string{".zip"},
	})
	fs, err := vfs.NewLocalFS(tmp)
	if err != nil {
		t.Fatal(err)
	}
	node, archives, err := HandleDirectoryVFS(fs, bookDir, 0)
	if err != nil || len(archives) != 1 {
		t.Fatal(archives, err)
	}
	var books []*model.Book
	appendDirBooks(&books, fs, node, tmp, 0, nil, testBookIDs(t))
	if len(books) != 1 {
		t.Fatal(books)
	}
	book := books[0]
	if len(book.PageInfos) != 1 || book.PageInfos[0].Name != "001.jpg" || book.PageInfos[0].Url == "" || book.Cover.Name != "001.jpg" {
		t.Fatalf("PageInfos = %+v, want only media page with generated URL", book.PageInfos)
	}
	if book.Type != model.TypeDir || book.BookPath != bookDir {
		t.Fatalf("book = %+v, want dir book at %s", book.BookInfo, bookDir)
	}
}

// 验证超过最大扫描深度的目录不会生成书籍。
func TestAppendLocalDirBooksSkipsOverMaxDepthNode(t *testing.T) {
	tmp := t.TempDir()
	nested := filepath.Join(tmp, "a", "b")
	if err := os.MkdirAll(nested, 0o755); err != nil {
		t.Fatalf("mkdir nested: %v", err)
	}

	oldStore := model.IStore
	model.IStore = &store.StoreInRam{}
	t.Cleanup(func() {
		model.IStore = oldStore
	})

	InitConfig(&testCfgScan{
		supportMediaType: []string{".jpg"},
		maxScanDepth:     0,
	})
	var books []*model.Book
	fs, err := vfs.NewLocalFS(tmp)
	if err != nil {
		t.Fatal(err)
	}
	appendDirBooks(&books, fs, DirNode{
		Name: "a",
		Path: filepath.Join(tmp, "a"),
		SubDirs: []DirNode{{
			Name: "b",
			Path: nested,
			Files: []model.PageInfo{{
				Name: "001.jpg",
				Path: filepath.Join(nested, "001.jpg"),
			}},
		}},
	}, tmp, 0, nil, testBookIDs(t))

	for _, book := range books {
		if book.BookPath == nested {
			t.Fatalf("unexpected nested book beyond max depth: %+v", book.BookInfo)
		}
	}
}

// 验证目录书籍内容变更后重新扫描会刷新页面列表。
func TestInitStoreRescansChangedDirectoryBook(t *testing.T) {
	tmp := t.TempDir()
	root := filepath.Join(tmp, "library")
	bookDir := filepath.Join(root, "book")
	if err := os.MkdirAll(bookDir, 0o755); err != nil {
		t.Fatalf("mkdir bookDir: %v", err)
	}
	if err := os.WriteFile(filepath.Join(bookDir, "001.jpg"), []byte("one"), 0o644); err != nil {
		t.Fatalf("write first image: %v", err)
	}
	initialModTime := time.Unix(1700000000, 0)
	if err := os.Chtimes(bookDir, initialModTime, initialModTime); err != nil {
		t.Fatalf("chtimes initial bookDir: %v", err)
	}

	oldStore := model.IStore
	oldCfg := config.CopyCfg()
	model.IStore = &store.StoreInRam{}
	*config.GetCfg() = oldCfg
	config.GetCfg().ConfigFile = filepath.Join(tmp, "config", "config.toml")
	config.GetCfg().MinImageNum = 1
	t.Cleanup(func() {
		model.IStore = oldStore
		*config.GetCfg() = oldCfg
	})

	scanCfg := &testCfgScan{
		excludePath:       []string{},
		supportMediaType:  []string{".jpg"},
		supportFileType:   []string{".zip", ".cbz", ".rar", ".cbr", ".tar", ".epub", ".pdf"},
		maxScanDepth:      -1,
		minImageNum:       1,
		timeoutLimitForSc: 0,
	}
	if err := InitStore(root, scanCfg); err != nil {
		t.Fatalf("initial InitStore: %v", err)
	}
	book := mustFindBookByPath(t, bookDir)
	oldBookID := book.BookID
	book.BookMarks = append(book.BookMarks, model.BookMark{
		Type:        model.UserMark,
		BookID:      "old-book-id",
		BookStoreID: "old-store-id",
		PageIndex:   1,
		Description: "keep",
		CreatedAt:   initialModTime,
		UpdatedAt:   initialModTime,
	})
	if err := model.IStore.StoreBook(book); err != nil {
		t.Fatalf("store bookmark state: %v", err)
	}

	if err := os.WriteFile(filepath.Join(bookDir, "002.jpg"), []byte("two"), 0o644); err != nil {
		t.Fatalf("write second image: %v", err)
	}
	changedModTime := initialModTime.Add(time.Hour)
	if err := os.Chtimes(bookDir, changedModTime, changedModTime); err != nil {
		t.Fatalf("chtimes changed bookDir: %v", err)
	}
	if err := InitStore(root, scanCfg); err != nil {
		t.Fatalf("rescan InitStore: %v", err)
	}

	refreshed := mustFindBookByPath(t, bookDir)
	if refreshed.PageCount != 2 {
		t.Fatalf("PageCount after rescan = %d, want 2", refreshed.PageCount)
	}
	if !refreshed.Modified.Equal(changedModTime) {
		t.Fatalf("Modified after rescan = %v, want %v", refreshed.Modified, changedModTime)
	}
	if len(refreshed.BookMarks) != 1 || refreshed.BookMarks[0].Description != "keep" {
		t.Fatalf("BookMarks after rescan = %+v, want preserved bookmark", refreshed.BookMarks)
	}
	if refreshed.BookMarks[0].BookID != refreshed.BookID {
		t.Fatalf("migrated bookmark BookID = %q, want %q", refreshed.BookMarks[0].BookID, refreshed.BookID)
	}
	if refreshed.BookMarks[0].BookStoreID != refreshed.GetStoreID() {
		t.Fatalf("migrated bookmark BookStoreID = %q, want %q", refreshed.BookMarks[0].BookStoreID, refreshed.GetStoreID())
	}
	// 配置增减支持的媒体类型时，目录本身可能没有变化。
	if err := os.WriteFile(filepath.Join(bookDir, "003.png"), nil, 0600); err != nil {
		t.Fatal(err)
	}
	if err := InitStore(root, scanCfg); err != nil {
		t.Fatal(err)
	}
	scanCfg.supportMediaType = append(scanCfg.supportMediaType, ".png")
	if err := InitStore(root, scanCfg); err != nil {
		t.Fatal(err)
	}
	if got := mustFindBookByPath(t, bookDir); got.PageCount != 3 || len(got.BookMarks) != 1 {
		t.Fatal(got)
	}
	if oldBookID == "" || refreshed.BookID == "" {
		t.Fatalf("book IDs should not be empty: old=%q new=%q", oldBookID, refreshed.BookID)
	}
}

// 验证远程 Comigo 书库扫描不会重复收录嵌套远程书籍。
func TestInitComigoStoreSkipsNestedRemoteBooks(t *testing.T) {
	for _, database := range []bool{false, true} {
		name := "json"
		if database {
			name = "sqlite"
		}
		t.Run(name, func(t *testing.T) { testInitComigoStore(t, database) })
	}
}

// 同一远端拓扑在 JSON 和 SQLite 中都应保留代理字段及本地阅读状态。
func testInitComigoStore(t *testing.T, database bool) {
	// 模拟远端 Comigo 里同时存在本地书、远程书和混合书组，覆盖嵌套远程书过滤。
	remoteBooks := map[string]model.Book{
		"local": {BookInfo: model.BookInfo{
			BookID: "local",
			Title:  "Local Book",
			Type:   model.TypeZip,
			Depth:  0,
		}, PageInfos: model.PageInfos{
			{Name: "001.jpg", Url: "/api/get-file?id=local&filename=001.jpg"},
			{Name: "002.jpg", Url: "/api/get-file?id=local&filename=002.jpg"},
		}},
		"nested-remote": {BookInfo: model.BookInfo{
			BookID:         "nested-remote",
			Title:          "Nested Remote Book",
			Type:           model.TypeZip,
			Depth:          0,
			IsRemote:       true,
			RemoteStoreKey: "remote-key",
		}, PageInfos: model.PageInfos{
			{Name: "001.jpg", Url: "/api/get-file?id=nested-remote&filename=001.jpg"},
			{Name: "002.jpg", Url: "/api/get-file?id=nested-remote&filename=002.jpg"},
		}},
		"empty": {BookInfo: model.BookInfo{BookID: "empty", Type: model.TypeZip}},
		"group": {BookInfo: model.BookInfo{
			BookID:       "group",
			Title:        "Mixed Group",
			Type:         model.TypeBooksGroup,
			Depth:        0,
			ChildBooksID: []string{"local", "nested-remote", "empty", "group"},
		}},
	}
	failedPath := ""
	server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.URL.Path == failedPath {
			http.Error(w, "temporary failure", http.StatusServiceUnavailable)
			return
		}
		switch r.URL.Path {
		case "/api/server":
			_ = json.NewEncoder(w).Encode(map[string]string{"Version": config.GetVersion()})
		case "/api/top-shelf":
			_ = json.NewEncoder(w).Encode([]model.StoreBookInfo{{
				DisplayName: "Remote Shelf",
				BookInfos: model.BookInfos{
					remoteBooks["group"].BookInfo,
					remoteBooks["local"].BookInfo,
					remoteBooks["nested-remote"].BookInfo,
				},
			}})
		case "/api/books/local", "/api/books/nested-remote", "/api/books/group", "/api/books/empty":
			book, ok := remoteBooks[strings.TrimPrefix(r.URL.Path, "/api/books/")]
			if !ok {
				http.NotFound(w, r)
				return
			}
			_ = json.NewEncoder(w).Encode(map[string]any{"data": book})
		default:
			http.NotFound(w, r)
		}
	}))
	defer server.Close()

	oldStore := model.IStore
	oldCfg := config.CopyCfg()
	model.IStore = &store.StoreInRam{}
	config.GetCfg().ConfigFile = filepath.Join(t.TempDir(), "config.toml")
	config.GetCfg().EnableDatabase = database
	if database {
		if err := sqlc.OpenDatabase(sqlc.DBOptions{Type: "sqlite", ConfigDir: t.TempDir()}); err != nil {
			t.Fatal(err)
		}
		model.IStore = sqlc.DbStore
		t.Cleanup(sqlc.CloseDatabase)
	}

	t.Cleanup(func() {
		model.IStore = oldStore
		*config.GetCfg() = oldCfg
	})

	// 预占远端子书的七位前缀，验证扫描、书组引用和实时读取都保留加长后的 ID。
	shortID := localComigoBookID(t, server.URL, "local")
	blocker := &model.Book{BookInfo: model.BookInfo{
		BookID: shortID, StoreUrl: t.TempDir(), BookPath: "occupied.cbz", Type: model.TypeCbz,
	}}
	if err := model.IStore.StoreBook(blocker); err != nil {
		t.Fatal(err)
	}
	scanCfg := &testCfgScan{timeoutLimitForSc: 5, minImageNum: 1}
	if err := InitStore(server.URL, scanCfg); err != nil {
		t.Fatalf("InitStore remote Comigo: %v", err)
	}

	localID := localComigoBookID(t, server.URL, "local")
	if len(localID) != 8 || localID[:7] != shortID {
		t.Fatalf("remote collision not expanded: %q -> %q", shortID, localID)
	}
	groupID := localComigoBookID(t, server.URL, "group")
	nestedRemoteID := localComigoBookID(t, server.URL, "nested-remote")
	if _, err := model.IStore.GetBook(localID); err != nil {
		t.Fatalf("本地书没有导入: %v", err)
	}
	group, err := model.IStore.GetBook(groupID)
	if err != nil {
		t.Fatalf("本地书组没有导入: %v", err)
	}
	if _, err := model.IStore.GetBook(nestedRemoteID); err == nil {
		t.Fatal("嵌套远程书被误导入")
	}
	// 混合书组应同步移除被跳过的远程子书，避免前端拿到不存在的 ChildBooksID。
	if group.ChildBooksNum != 1 || len(group.ChildBooksID) != 1 || group.ChildBooksID[0] != localID {
		t.Fatalf("书组子书 ID = %v，期望只保留 %q", group.ChildBooksID, localID)
	}
	book, err := model.IStore.GetBook(localID)
	if err != nil || book.RemoteBookID != "local" || book.RemoteShelfName != "Remote Shelf" || book.RemoteShelfKey == "" || book.RemoteStoreKey == "" {
		t.Fatalf("remote fields lost: %#v, %v", book, err)
	}
	if _, err := comigo_remote.IndexedBook(server.URL+"/other", localID); err == nil {
		t.Fatal("允许跨书库解析远端 ID")
	}
	refreshed, handled, err := comigo_remote.ResolveBook([]string{server.URL}, book.RemoteStoreKey, localID, "default", 5)
	if err != nil || !handled || refreshed.BookID != localID || !strings.Contains(refreshed.PageInfos[0].Url, "id="+localID) {
		t.Fatalf("remote refresh changed assigned ID: %+v, %v", refreshed, err)
	}
	if err := model.IStore.StoreBookMark(model.NewBookMark(model.UserMark, localID, book.GetStoreID(), 1, "本地书签")); err != nil {
		t.Fatal(err)
	}
	if err := InitStore(server.URL, scanCfg); err != nil {
		t.Fatal(err)
	}
	marks, err := model.IStore.GetBookMarks(localID)
	if err != nil || len(*marks) != 1 {
		t.Fatalf("remote rescan lost local bookmarks: %v, %v", marks, err)
	}

	// 顶层、书组和子书失败均不得清理旧索引，也不能覆盖旧拓扑与书签。
	for _, failed := range []string{"/api/top-shelf", "/api/books/group", "/api/books/local"} {
		failedPath = failed
		if err := InitStore(server.URL, scanCfg); err == nil {
			t.Fatalf("%s failure must be reported", failed)
		}
		marks, err := model.IStore.GetBookMarks(localID)
		if err != nil || len(*marks) != 1 {
			t.Fatalf("%s lost bookmarks: %v, %v", failed, marks, err)
		}
		group, err := model.IStore.GetBook(groupID)
		if err != nil || len(group.ChildBooksID) != 1 || group.ChildBooksID[0] != localID {
			t.Fatalf("%s changed old group: %v, %v", failed, group, err)
		}
	}

}

// 验证远程书库删除失效书籍时会同时清理生成的分组。
func TestDeleteStaleComigoRemoteBooksRemovesGeneratedGroups(t *testing.T) {
	oldStore := model.IStore
	model.IStore = &store.StoreInRam{}
	t.Cleanup(func() {
		model.IStore = oldStore
	})

	const remoteStore = "http://example.com"
	currentBook := &model.Book{BookInfo: model.BookInfo{
		BookID:         "current",
		StoreUrl:       remoteStore,
		Type:           model.TypeZip,
		IsRemote:       true,
		RemoteBookID:   "remote-current",
		RemoteStoreKey: "remote-key",
	}}
	missingBook := &model.Book{BookInfo: model.BookInfo{
		BookID:         "missing",
		StoreUrl:       remoteStore,
		Type:           model.TypeZip,
		IsRemote:       true,
		RemoteBookID:   "remote-missing",
		RemoteStoreKey: "remote-key",
	}}
	generatedGroup := &model.Book{BookInfo: model.BookInfo{
		BookID:         "generated-group",
		StoreUrl:       remoteStore,
		Type:           model.TypeBooksGroup,
		IsRemote:       true,
		RemoteStoreKey: "remote-key",
	}}
	originalRemoteGroup := &model.Book{BookInfo: model.BookInfo{
		BookID:         "original-remote-group",
		StoreUrl:       remoteStore,
		Type:           model.TypeBooksGroup,
		IsRemote:       true,
		RemoteBookID:   "remote-group",
		RemoteStoreKey: "remote-key",
	}}
	localGroup := &model.Book{BookInfo: model.BookInfo{
		BookID:   "local-group",
		StoreUrl: "/local/books",
		Type:     model.TypeBooksGroup,
	}}
	for _, book := range []*model.Book{currentBook, missingBook, generatedGroup, originalRemoteGroup, localGroup} {
		if err := model.IStore.StoreBook(book); err != nil {
			t.Fatalf("StoreBook(%s): %v", book.BookID, err)
		}
	}

	existing, err := model.IStore.ListBooks()
	if err != nil {
		t.Fatal(err)
	}
	if err := deleteStaleComigoRemoteBooks(remoteStore, existing, map[string]string{"remote-current": "current", "remote-group": "original-remote-group"}); err != nil {
		t.Fatal(err)
	}

	if _, err := model.IStore.GetBook("current"); err != nil {
		t.Fatalf("当前远程书被误删: %v", err)
	}
	if _, err := model.IStore.GetBook("local-group"); err != nil {
		t.Fatalf("本地书组被误删: %v", err)
	}
	if _, err := model.IStore.GetBook("original-remote-group"); err != nil {
		t.Fatalf("远端原始书组被误删: %v", err)
	}
	if _, err := model.IStore.GetBook("missing"); err == nil {
		t.Fatal("缺失的远程书没有被删除")
	}
	if _, err := model.IStore.GetBook("generated-group"); err == nil {
		t.Fatal("本地生成的远程书组没有被删除")
	}
}

func localComigoBookID(t *testing.T, storeURL string, remoteBookID string) string {
	t.Helper()
	key, err := comigo_remote.StoreKey(storeURL)
	if err != nil {
		t.Fatal(err)
	}
	book := model.BookInfo{RemoteStoreKey: key, RemoteBookID: remoteBookID}
	if err := testBookIDs(t).Assign(&book); err != nil {
		t.Fatal(err)
	}
	return book.BookID
}

func mustFindBookByPath(t *testing.T, bookPath string) *model.Book {
	t.Helper()
	absBookPath, err := filepath.Abs(bookPath)
	if err != nil {
		t.Fatalf("abs bookPath: %v", err)
	}
	books, err := model.IStore.ListBooks()
	if err != nil {
		t.Fatalf("ListBooks: %v", err)
	}
	for _, book := range books {
		if book.BookPath == absBookPath && book.Type == model.TypeDir {
			return book
		}
	}
	t.Fatalf("cannot find TypeDir book at %s in %+v", absBookPath, books)
	return nil
}

// 重扫未变化的多本书只读取一次全库，不随文件数重复加载数据库页面与书签。
func TestUnchangedRescanListsBooksOnce(t *testing.T) {
	for _, backend := range []string{"json", "sqlite"} {
		t.Run(backend, func(t *testing.T) {
			oldCfg, oldStore := config.CopyCfg(), model.IStore
			defer func() { config.ReplaceConfig(oldCfg); model.IStore = oldStore }()
			config.GetCfg().ConfigFile = filepath.Join(t.TempDir(), "config.toml")
			config.GetCfg().MinImageNum = 1
			var backing model.StoreInterface = &store.StoreInRam{}
			config.GetCfg().EnableDatabase = backend == "sqlite"
			if backend == "sqlite" {
				if err := sqlc.OpenDatabase(sqlc.DBOptions{Type: "sqlite", ConfigDir: t.TempDir()}); err != nil {
					t.Fatal(err)
				}
				defer sqlc.CloseDatabase()
				backing = sqlc.DbStore
			}
			counted := &countingScanStore{StoreInterface: backing}
			model.IStore = counted
			root := t.TempDir()
			for _, name := range []string{".", "a", "b", "c"} {
				dir := filepath.Join(root, name)
				if err := os.MkdirAll(dir, 0700); err != nil {
					t.Fatal(err)
				}
				if err := os.WriteFile(filepath.Join(dir, "001.jpg"), []byte("fixture"), 0600); err != nil {
					t.Fatal(err)
				}
			}
			cfg := &testCfgScan{supportMediaType: []string{".jpg"}, minImageNum: 1, maxScanDepth: -1}
			if err := InitStore(root, cfg); err != nil {
				t.Fatal(err)
			}
			counted.calls, counted.loads = 0, 0
			if err := InitStore(root, cfg); err != nil {
				t.Fatal(err)
			}
			if backend == "sqlite" && counted.loads != 1 {
				t.Fatal("失败记录读取次数", counted.loads)
			}
			if counted.calls != 1 {
				t.Fatalf("ListBooks calls = %d, want 1", counted.calls)
			}
		})
	}
}

type countingScanStore struct {
	model.StoreInterface
	calls, loads int
}

// 将失败记录读取传给实际数据库并计数。
func (s *countingScanStore) LoadScanFailures() (scanFailureCache, error) {
	s.loads++
	return s.StoreInterface.(scanFailureStore).LoadScanFailures()
}
func (s *countingScanStore) SaveScanFailures(records scanFailureCache) error {
	return s.StoreInterface.(scanFailureStore).SaveScanFailures(records)
}

func (s *countingScanStore) ListBooks() ([]*model.Book, error) {
	s.calls++
	return s.StoreInterface.ListBooks()
}

// testBookIDs 为扫描测试创建当前书库的 ID 占用表。
func testBookIDs(t *testing.T) *model.BookIDIndex {
	t.Helper()
	books, err := model.IStore.ListBooks()
	if err != nil {
		t.Fatal(err)
	}
	ids, err := model.NewBookIDIndex(books)
	if err != nil {
		t.Fatal(err)
	}
	return ids
}

// 在本地模拟远端目录并统计列举次数。
type countedRemote struct {
	vfs.FileSystem
	reads int
}

func (f *countedRemote) IsRemote() bool { return true }
func (f *countedRemote) ReadDir(path string) ([]vfs.DirEntry, error) {
	f.reads++
	return f.FileSystem.ReadDir(path)
}

// 根目录与两层子目录只列举三次，取图信息复用扫描结果。
func TestRemoteDirectoryListedOnce(t *testing.T) {
	old, prev, scanCfg := config.CopyCfg(), model.IStore, cfg
	defer func() { config.ReplaceConfig(old); model.IStore = prev; cfg = scanCfg }()
	c := config.CopyCfg()
	c.ConfigFile = filepath.Join(t.TempDir(), "config.toml")
	c.MinImageNum = 1
	config.ReplaceConfig(c)
	model.IStore = &store.StoreInRam{}
	InitConfig(&testCfgScan{supportMediaType: []string{".jpg"}, maxScanDepth: -1})
	root := t.TempDir()
	leaf := filepath.Join(root, "a", "b")
	if err := os.MkdirAll(leaf, 0700); err != nil {
		t.Fatal(err)
	}
	if err := os.WriteFile(filepath.Join(leaf, "1.jpg"), []byte("test"), 0600); err != nil {
		t.Fatal(err)
	}
	fs, err := vfs.NewLocalFS(root)
	if err != nil {
		t.Fatal(err)
	}
	remote := &countedRemote{FileSystem: fs}
	if err := scanPath(remote, "webdav://example.invalid", nil, testBookIDs(t), &scanFailures{}); err != nil {
		t.Fatal(err)
	}
	book := mustFindBookByPath(t, leaf)
	if remote.reads != 3 || book.Depth != 1 || !book.IsRemote || book.Cover.Name != "1.jpg" {
		t.Fatal(remote.reads, book)
	}
}
