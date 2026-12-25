package scan

import (
	"archive/tar"
	"bytes"
	"github.com/yumenaka/comigo/tools/vfs"
	"net/url"
	"os"
	"path/filepath"
	"testing"
	"time"

	"github.com/klauspost/compress/zip"
	"github.com/yumenaka/comigo/config"
	"github.com/yumenaka/comigo/model"
	"github.com/yumenaka/comigo/store"
	"github.com/yumenaka/comigo/tools/file"
)

// 非 UTF-8 文件名即使目录遍历没有报错，也必须解码并使用相同编码读取图片。
func TestShiftJISZipNamesAndReading(t *testing.T) {
	old := cfg
	t.Cleanup(func() { cfg = old })
	settings := config.CopyCfg()
	settings.ZipFileTextEncoding = "shiftjis"
	cfg = &settings
	var buf bytes.Buffer
	writer := zip.NewWriter(&buf)
	entry, err := writer.Create("xx.png")
	if err != nil {
		t.Fatal(err)
	}
	if _, err = entry.Write([]byte("image fixture")); err != nil {
		t.Fatal(err)
	}
	if err = writer.Close(); err != nil {
		t.Fatal(err)
	}
	archive := bytes.ReplaceAll(buf.Bytes(), []byte("xx.png"), []byte{0x82, 0xa0, '.', 'p', 'n', 'g'})
	path := filepath.Join(t.TempDir(), "book.zip")
	if err = os.WriteFile(path, archive, 0600); err != nil {
		t.Fatal(err)
	}
	fs, err := vfs.NewLocalFS(filepath.Dir(path))
	if err != nil {
		t.Fatal(err)
	}
	book := &model.Book{BookInfo: model.BookInfo{BookPath: path, Type: model.TypeZip}}
	if err = scanArchive(fs, book); err != nil {
		t.Fatal(err)
	}
	if len(book.PageInfos) != 1 || book.PageInfos[0].Name != "あ.png" || !book.NonUTF8Zip || book.ZipTextEncoding != "shiftjis" {
		t.Fatalf("book=%+v pages=%+v", book.BookInfo, book.PageInfos)
	}
	data, err := file.GetSingleFile(path, book.PageInfos[0].Name, book.ZipTextEncoding)
	if err != nil || string(data) != "image fixture" {
		t.Fatalf("data=%q err=%v", data, err)
	}
}

// ZIP 和 TAR 的本地、远端分支都需要跳过排除目录，保留同级页面及原始名称。
func TestArchivePages(t *testing.T) {
	old := cfg
	defer func() { cfg = old }()
	cfg = &testCfgScan{supportMediaType: []string{".jpg"}}
	root := t.TempDir()
	fs, err := vfs.NewLocalFS(root)
	if err != nil {
		t.Fatal(err)
	}
	names := []string{".comigo/a.jpg", "2.jpg", "sub/1+.jpg"}
	for _, ext := range []string{".cbz", ".tar"} {
		var buf bytes.Buffer
		if ext == ".cbz" {
			w := zip.NewWriter(&buf)
			for _, name := range names {
				if _, err := w.Create(name); err != nil {
					t.Fatal(err)
				}
			}
			if err := w.Close(); err != nil {
				t.Fatal(err)
			}
		} else {
			w := tar.NewWriter(&buf)
			for _, name := range names {
				if err := w.WriteHeader(&tar.Header{Name: name, Mode: 0600}); err != nil {
					t.Fatal(err)
				}
			}
			if err := w.Close(); err != nil {
				t.Fatal(err)
			}
		}
		path := filepath.Join(root, "book"+ext)
		if err := os.WriteFile(path, buf.Bytes(), 0600); err != nil {
			t.Fatal(err)
		}
		for _, source := range []vfs.FileSystem{fs, &countedRemote{FileSystem: fs}} {
			ids, _ := model.NewBookIDIndex(nil)
			b, err := scanFileGetBook(source, model.PageInfo{Path: path, Size: int64(buf.Len())}, root, 0, ids)
			if err != nil {
				t.Fatalf("%s remote=%v: %v", ext, source.IsRemote(), err)
			}
			if len(b.PageInfos) != 2 || b.PageInfos[0].PageNum == b.PageInfos[1].PageNum {
				t.Fatal(b.PageInfos)
			}
			for i, page := range b.PageInfos {
				u, err := url.Parse(page.Url)
				if err != nil || page.Name != names[i+1] || u.Query().Get("filename") != page.Name {
					t.Fatal(page, err)
				}
				if _, err := file.GetSingleFile(path, page.Name, ""); err != nil {
					t.Fatal(err)
				}
			}
		}
	}
}

// 文件没有变化时，编码改变与旧索引迁移也必须重扫，编码一致才继续复用索引。
func TestZIPEncodingInvalidatesExistingMetadata(t *testing.T) {
	oldCfg, oldStore := cfg, model.IStore
	t.Cleanup(func() { cfg = oldCfg; model.IStore = oldStore })
	settings := config.CopyCfg()
	settings.ZipFileTextEncoding = "shiftjis"
	cfg = &settings
	model.IStore = &store.StoreInRam{}
	dir := t.TempDir()
	path := filepath.Join(dir, "book.zip")
	modified := time.Now()
	for _, encoding := range []string{"", "gbk", "shiftjis"} {
		book := &model.Book{BookInfo: model.BookInfo{BookID: "fixture", Type: model.TypeZip, StoreUrl: dir, BookPath: path, FileSize: 12, Modified: modified, ZipTextEncoding: encoding, CreatedByVersion: config.GetVersion()}}
		if err := model.IStore.StoreBook(book); err != nil {
			t.Fatal(err)
		}
		skip := unchangedBook(book, 12, modified)
		if skip != (encoding == "shiftjis") {
			t.Fatalf("encoding=%q skip=%v", encoding, skip)
		}
	}
}
