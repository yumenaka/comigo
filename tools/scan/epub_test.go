package scan

import (
	"archive/zip"
	"fmt"
	"os"
	"path/filepath"
	"testing"

	"github.com/yumenaka/comigo/config"
	"github.com/yumenaka/comigo/model"
	"github.com/yumenaka/comigo/sqlc"
	"github.com/yumenaka/comigo/store"
	"github.com/yumenaka/comigo/tools/vfs"
)

// 纯文字 EPUB 必须能入库，而空 ZIP 漫画仍受最少图片数限制。
func TestTextEPUBIsStoredWithoutImages(t *testing.T) {
	oldStore, oldScanCfg, oldCfg := model.IStore, cfg, config.CopyCfg()
	t.Cleanup(func() { model.IStore = oldStore; cfg = oldScanCfg; config.ReplaceConfig(oldCfg) })
	model.IStore = &store.StoreInRam{}
	InitConfig(&testCfgScan{minImageNum: 5, supportMediaType: []string{".jpg"}, supportFileType: []string{".epub", ".zip"}})
	settings := config.CopyCfg()
	settings.ConfigFile = filepath.Join(t.TempDir(), "config.toml")
	config.ReplaceConfig(settings)
	dir := t.TempDir()
	filename := filepath.Join(dir, "text.epub")
	f, err := os.Create(filename)
	if err != nil {
		t.Fatal(err)
	}
	z := zip.NewWriter(f)
	for name, content := range map[string]string{
		"mimetype":               "application/epub+zip",
		"META-INF/container.xml": `<container><rootfiles><rootfile full-path="book.opf"/></rootfiles></container>`,
		"book.opf":               `<package xmlns="http://www.idpf.org/2007/opf" version="3.0"><metadata xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:title>Text book</dc:title><dc:creator>Author</dc:creator></metadata><manifest><item id="text" href="text.xhtml" media-type="application/xhtml+xml"/></manifest><spine><itemref idref="text"/></spine></package>`,
		"text.xhtml":             `<html xmlns="http://www.w3.org/1999/xhtml"><head><title>Text</title></head><body><h1>纯文字</h1><p>没有图片也可以阅读。</p></body></html>`,
	} {
		w, err := z.Create(name)
		if err != nil {
			t.Fatal(err)
		}
		if _, err = w.Write([]byte(content)); err != nil {
			t.Fatal(err)
		}
	}
	if err := z.Close(); err != nil {
		t.Fatal(err)
	}
	if err := f.Close(); err != nil {
		t.Fatal(err)
	}
	fs, err := vfs.NewLocalFS(dir)
	if err != nil {
		t.Fatal(err)
	}
	book, err := scanFileGetBook(fs, model.PageInfo{Path: filename}, dir, 0, testBookIDs(t))
	if err != nil {
		t.Fatal(err)
	}
	if len(book.PageInfos) != 0 {
		t.Fatal("纯文字不应伪造图片页")
	}
	comic := &model.Book{BookInfo: model.BookInfo{BookID: "empty-comic", Type: model.TypeZip}}
	if err := addBooksToStore([]*model.Book{book, comic}, nil); err != nil {
		t.Fatal(err)
	}
	if _, err := model.IStore.GetBook(book.BookID); err != nil {
		t.Fatalf("纯文字 EPUB 被过滤: %v", err)
	}
	if _, err := model.IStore.GetBook(comic.BookID); err == nil {
		t.Fatal("空 ZIP 漫画不应入库")
	}
}

// 暂时低于图片门槛时保留上一份索引，恢复后迁移书签且只留一个 ID。
func TestRescanFilteredArchiveKeepsMarks(t *testing.T) {
	for _, backend := range []string{"json", "sqlite"} {
		t.Run(backend, func(t *testing.T) {
			old, prev, scanConfig := config.CopyCfg(), model.IStore, cfg
			defer func() { config.ReplaceConfig(old); model.IStore = prev; cfg = scanConfig }()
			dir := t.TempDir()
			path := filepath.Join(dir, "book.zip")
			c := config.CopyCfg()
			c.ConfigFile = filepath.Join(dir, "config.toml")
			c.MinImageNum = 2
			c.EnableDatabase = backend == "sqlite"
			c.SupportFileType = []string{".zip"}
			c.SupportMediaType = []string{".jpg"}
			c.StoreUrls = []string{path}
			config.ReplaceConfig(c)
			model.IStore = &store.StoreInRam{}
			if c.EnableDatabase {
				if err := sqlc.OpenDatabase(sqlc.DBOptions{Type: "sqlite", ConfigDir: dir}); err != nil {
					t.Fatal(err)
				}
				defer sqlc.CloseDatabase()
				model.IStore = sqlc.DbStore
			}
			for _, count := range []int{2, 1, 3} {
				f, err := os.Create(path)
				if err != nil {
					t.Fatal(err)
				}
				z := zip.NewWriter(f)
				for i := range count {
					if _, err := z.Create(fmt.Sprintf("%d.jpg", i)); err != nil {
						t.Fatal(err)
					}
				}
				if err := z.Close(); err != nil {
					t.Fatal(err)
				}
				if err := f.Close(); err != nil {
					t.Fatal(err)
				}
				if err := InitStore(path, config.GetCfg()); err != nil {
					t.Fatal(err)
				}
				books, err := model.IStore.ListBooks()
				if err != nil || len(books) != 1 {
					t.Fatalf("图片 %d, 书籍 %d: %v", count, len(books), err)
				}
				b := books[0]
				if b.Cover.Name != "0.jpg" {
					t.Fatalf("重扫封面错误: %+v", b.Cover)
				}
				if count == 2 {
					if err := model.IStore.StoreBookMark(model.NewBookMark(model.UserMark, b.BookID, b.GetStoreID(), 1, "保留")); err != nil {
						t.Fatal(err)
					}
				} else if len(b.BookMarks) != 1 || b.BookMarks[0].BookID != b.BookID || b.PageCount != max(2, count) {
					t.Fatalf("重扫丢失进度: %+v", b)
				}
			}
			// 重新加载持久化的封面及进度。
			if !c.EnableDatabase {
				ram := &store.StoreInRam{}
				if err := ram.LoadBooks(); err != nil {
					t.Fatal(err)
				}
				model.IStore = ram
			}
			if err := os.Remove(path); err != nil {
				t.Fatal(err)
			}
			if _, err := store.TopOfShelfInfo("default"); err != nil {
				t.Fatal(err)
			}
			if books, err := model.IStore.ListBooks(); err != nil || len(books) != 1 || len(books[0].BookMarks) != 1 || books[0].Cover.Name != "0.jpg" {
				t.Fatalf("离线访问后丢失索引: %v %v", books, err)
			}
		})
	}
}
