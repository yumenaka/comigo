package model

import (
	"fmt"
	"slices"
	"sync/atomic"

	"github.com/yumenaka/comigo/assets/locale"
	"github.com/yumenaka/comigo/config"
	"github.com/yumenaka/comigo/tools"
)

// LibraryRevision 书库写入后递增，供终端判断是否需要重新读取书架。
var LibraryRevision atomic.Uint64

// StoreInterface 书库相关基本操作接口
type StoreInterface interface {
	StoreBook(b *Book) error
	ReplaceBook(previousID string, b *Book) error
	GetBook(id string) (*Book, error)
	DeleteBook(id string) error
	ListBooks() ([]*Book, error)
	GenerateBookGroup() error
	StoreBookMark(mark *BookMark) error
	GetBookMarks(bookID string) (*BookMarks, error)
	DeleteBookMark(bookID string, markType MarkType, pageIndex int) error
}

var IStore StoreInterface

// ListBookIndex 内存书库直接复用只读快照，数据库按需读取书签并跳过页面。
func ListBookIndex(withMarks bool) ([]*Book, error) {
	if db, ok := IStore.(interface{ ListBookIndex(bool) ([]*Book, error) }); ok {
		return db.ListBookIndex(withMarks)
	}
	return IStore.ListBooks()
}

// activeStores 本地书库用绝对路径匹配索引，远端保留原地址。
func activeStores() ([]string, error) {
	urls := config.GetCfg().StoreUrls
	keys := make([]string, len(urls))
	for i, url := range urls {
		key, _, err := tools.NormalizeStoreURLForCompare(url)
		if err != nil {
			return nil, err
		}
		keys[i] = key
	}
	return keys, nil
}

// GetShelfBook 书籍直链与书架使用同一可见范围，移出配置后仍为扫描保留原索引。
func GetShelfBook(id string) (*Book, error) {
	b, err := IStore.GetBook(id)
	if err != nil {
		return nil, err
	}
	// 常规的绝对路径和远端地址无需为每张图片重新分配整份书库列表。
	if !b.Deleted && slices.Contains(config.GetCfg().StoreUrls, b.StoreUrl) {
		return b, nil
	}
	stores, err := activeStores()
	if err != nil {
		return nil, err
	}
	if b.Deleted || !slices.Contains(stores, b.StoreUrl) {
		return nil, fmt.Errorf(locale.GetString("err_getbook_cannot_find"), id)
	}
	return b, nil
}

// ListShelfBooks 过滤未配置的书库，不因源目录暂时离线而隐藏书目。
func ListShelfBooks(withMarks bool) ([]*Book, error) {
	stores, err := activeStores()
	if err != nil {
		return nil, err
	}
	books, err := ListBookIndex(withMarks)
	if err != nil {
		return nil, err
	}
	active := make(map[string]bool, len(stores))
	for _, key := range stores {
		active[key] = true
	}
	return slices.DeleteFunc(books, func(b *Book) bool { return b.Deleted || !active[b.StoreUrl] }), nil
}
