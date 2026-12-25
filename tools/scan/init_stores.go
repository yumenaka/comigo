package scan

import (
	"errors"

	"github.com/yumenaka/comigo/assets/locale"
	"github.com/yumenaka/comigo/model"
	"github.com/yumenaka/comigo/tools/logger"
)

// InitAllStore 扫描书库路径，取得书籍
func InitAllStore(cfg ConfigInterface) error {
	var scanErrors []error
	storeUrls := cfg.GetStoreUrls()
	for _, storeUrl := range storeUrls {
		err := InitStore(storeUrl, cfg)
		if err != nil {
			logger.Infof(locale.GetString("scan_error")+" path:%s %s", storeUrl, err)
			scanErrors = append(scanErrors, err)
			continue
		}
	}
	return errors.Join(append(scanErrors, model.IStore.GenerateBookGroup())...)
}

// acceptsPages 保持纯文字 EPUB 和单媒体文件可读，空目录始终不成书。
func acceptsPages(b *model.Book) bool {
	switch b.Type {
	case model.TypeZip, model.TypeRar, model.TypeCbz, model.TypeCbr, model.TypeTar, model.TypeDir:
		return len(b.PageInfos) >= cfg.GetMinImageNum() && (b.Type != model.TypeDir || len(b.PageInfos) > 0)
	}
	return true
}

// addBooksToStore 先检查页数，再由存储层在同一次写入中迁移书签和替换旧索引。
func addBooksToStore(books []*model.Book, previous map[string]*model.Book) error {
	for _, b := range books {
		b.PageCount = len(b.PageInfos)
		if !acceptsPages(b) {
			continue
		}
		key := b.BookPath
		if b.RemoteBookID != "" {
			key = b.RemoteBookID
		}
		var err error
		if old := previous[key]; old != nil {
			err = model.IStore.ReplaceBook(old.BookID, b)
		} else {
			err = model.IStore.StoreBook(b)
		}
		if err != nil {
			return err
		}
	}
	return nil
}
