package scan

import (
	"context"
	"io"
	"net/url"
	"path"
	"time"

	"github.com/klauspost/compress/zip"
	"github.com/yumenaka/archives"
	"github.com/yumenaka/comigo/assets/locale"
	"github.com/yumenaka/comigo/model"
	"github.com/yumenaka/comigo/tools/archivebook"
	"github.com/yumenaka/comigo/tools/file"
	"github.com/yumenaka/comigo/tools/logger"
	"github.com/yumenaka/comigo/tools/vfs"
)

// scanArchive 本地和远端直接遍历归档条目，不重建目录树，也不因跳过目录而漏掉兄弟文件。
func scanArchive(fs vfs.FileSystem, b *model.Book) error {
	reader, err := fs.OpenReaderAtSeeker(b.BookPath)
	if err != nil {
		return err
	}
	if closer, ok := reader.(io.Closer); ok {
		defer closer.Close()
	}
	ctx, cancel := context.WithTimeout(context.Background(), 30*time.Second)
	defer cancel()
	charset := ""
	switch b.Type {
	case model.TypeZip, model.TypeCbz, model.TypeEpub:
		b.ZipTextEncoding = cfg.GetZipFileTextEncoding()
		charset = b.ZipTextEncoding
		if charset == "" {
			charset = "gbk"
		}
	}
	err = archivebook.Walk(ctx, b.BookPath, reader, charset, func(_ context.Context, f archives.FileInfo) error {
		name := f.NameInArchive
		if f.IsDir() || !IsSupportMedia(name) {
			return nil
		}
		// ZIP 中的目录不一定有独立条目。
		for dir := path.Dir(name); dir != "." && dir != "/"; dir = path.Dir(dir) {
			switch path.Base(dir) {
			case ".comigo", "flutter_ui", "node_modules":
				return nil
			}
			if IsSkipDir(dir) {
				return nil
			}
		}
		if header, ok := f.Header.(zip.FileHeader); ok && header.NonUTF8 {
			b.NonUTF8Zip = true
		}
		b.PageInfos = append(b.PageInfos, model.PageInfo{
			Name: name, Size: f.Size(), ModTime: f.ModTime(), PageNum: len(b.PageInfos) + 1,
			Url: "/api/get-file?id=" + b.BookID + "&filename=" + url.QueryEscape(name),
		})
		return nil
	})
	if err != nil || b.Type != model.TypeEpub {
		return err
	}
	local := b.BookPath
	if b.IsRemote {
		local, err = downloadToCache(fs, b.BookPath, b.BookID)
		if err != nil {
			logger.Infof(locale.GetString("log_failed_to_get_metadata_from_epub"), b.BookPath, err)
			return nil
		}
	}
	applyEpubInfoFromLocalFile(local, b)
	return nil
}

// applyEpubInfoFromLocalFile 按 EPUB 阅读顺序排列页面并补齐出版信息。
func applyEpubInfoFromLocalFile(epubPath string, newBook *model.Book) {
	imageList, err := file.GetImageListFromEpubFile(epubPath)
	if err == nil {
		newBook.SortPagesByImageList(imageList)
	} else {
		logger.Infof(locale.GetString("log_failed_to_get_image_list_from_epub"), epubPath, err)
	}

	metaData, err := file.GetEpubMetadata(epubPath)
	if err == nil {
		newBook.Author = metaData.Creator
		newBook.Press = metaData.Publisher
	} else {
		logger.Infof(locale.GetString("log_failed_to_get_metadata_from_epub"), epubPath, err)
	}
}
