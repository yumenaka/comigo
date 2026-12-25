package sqlc

import (
	"context"
	"database/sql"
	"encoding/json"
	"errors"
	"fmt"

	"github.com/yumenaka/comigo/assets/locale"
	"github.com/yumenaka/comigo/config"
	"github.com/yumenaka/comigo/model"
	"github.com/yumenaka/comigo/store"
	"github.com/yumenaka/comigo/tools/logger"
)

// StoreBook 向数据库中插入一本书
func (db *StoreDatabase) StoreBook(book *model.Book) error {
	return db.write(func(tx *StoreDatabase) error { return tx.storeBook(book) })
}

// ReplaceBook 在写事务内读取最后一次进度，新书和旧 ID 一起提交或回滚。
func (db *StoreDatabase) ReplaceBook(previousID string, book *model.Book) error {
	return db.write(func(tx *StoreDatabase) error {
		previous, err := tx.getBook(previousID, false)
		if err != nil {
			return err
		}
		book.RestoreReadingState(previous)
		if err := tx.storeBook(book); err != nil {
			return err
		}
		if previousID != book.BookID {
			return tx.deleteBook(previousID)
		}
		return nil
	})
}

func (db *StoreDatabase) storeBook(book *model.Book) error {
	if book == nil {
		return fmt.Errorf("book is nil")
	}
	if book.BookID == "" {
		return fmt.Errorf("book ID is empty: %s", book.BookPath)
	}
	if err := db.CheckDBQueries(); err != nil {
		return fmt.Errorf("StoreBook: %v", err)
	}
	ctx := context.Background()
	// 在同一写事务中核对身份，不能把短 ID 碰撞当作书籍更新。
	existing, err := db.queries.GetBookByID(ctx, book.BookID)
	if err == nil {
		previous := FromSQLCBook(existing)
		if err := model.CheckBookID(&previous.BookInfo, &book.BookInfo); err != nil {
			return err
		}
	} else if !errors.Is(err, sql.ErrNoRows) {
		return err
	}
	if err := db.queries.UpsertBook(ctx, ToSQLCUpsertBookParams(book)); err != nil {
		return fmt.Errorf("store book: %w", err)
	}
	// 保存书籍的页面信息。即使列表为空也要清理旧记录，保持和 JSON 元数据一致。
	err = db.saveBookPageInfos(ctx, book.BookID, book.PageInfos)
	if err != nil {
		return fmt.Errorf("book media files error: %v", err)
	}
	if err := db.saveBookBookmarks(ctx, book.BookID, book.BookMarks); err != nil {
		return fmt.Errorf("book bookmarks error: %v", err)
	}
	return nil
}

// StoreBookMark 在事务内更新单本书的进度。
func (db *StoreDatabase) StoreBookMark(mark *model.BookMark) error {
	if mark == nil {
		return errors.New("bookmark is nil")
	}
	return db.updateMark(*mark, false)
}

// DeleteBookMark 在事务内删除指定页的书签。
func (db *StoreDatabase) DeleteBookMark(id string, typ model.MarkType, page int) error {
	return db.updateMark(model.BookMark{BookID: id, Type: typ, PageIndex: page}, true)
}

// updateMark 和内存书库共用同一套书签匹配规则。
func (db *StoreDatabase) updateMark(mark model.BookMark, remove bool) error {
	return db.write(func(tx *StoreDatabase) error {
		marks, err := tx.readMarks(mark.BookID)
		if err != nil {
			return err
		}
		updated, err := marks.Updated(mark, remove)
		if err != nil {
			return err
		}
		return tx.saveBookBookmarks(context.Background(), mark.BookID, updated)
	})
}

// readMarks 区分不存在的书和无书签的书，不读取页面。
func (db *StoreDatabase) readMarks(id string) (model.BookMarks, error) {
	ctx := context.Background()
	if _, err := db.queries.GetBookByID(ctx, id); err != nil {
		return nil, fmt.Errorf(locale.GetString("err_getbookmark_cannot_find"), id)
	}
	rows, err := db.queries.ListBookmarksByBookID(ctx, id)
	if err != nil {
		return nil, err
	}
	return FromSQLCBookmarks(rows), nil
}

// GetBookMarks 同一读锁内核对书籍和读取书签。
func (db *StoreDatabase) GetBookMarks(id string) (*model.BookMarks, error) {
	if err := db.CheckDBQueries(); err != nil {
		return nil, err
	}
	db.mu.RLock()
	defer db.mu.RUnlock()
	marks, err := db.readMarks(id)
	if err != nil {
		return nil, err
	}
	return &marks, nil
}

// saveBookPageInfos  保存书籍的媒体文件信息
func (db *StoreDatabase) saveBookPageInfos(ctx context.Context, bookID string, pageInfos []model.PageInfo) error {
	// 先删除旧的媒体文件记录
	err := db.queries.DeletePageInfosByBookID(ctx, bookID)
	if err != nil {
		return fmt.Errorf("delete old media files error: %v", err)
	}

	// 插入新的媒体文件记录
	for _, pageInfo := range pageInfos {
		// 设置页码
		createParams := ToSQLCCreatePageInfoParams(pageInfo, bookID)
		_, err := db.queries.CreatePageInfo(ctx, createParams)
		if err != nil {
			return fmt.Errorf("create media file %s error: %v", pageInfo.Name, err)
		}
	}
	if config.GetCfg().Debug {
		logger.Infof(locale.GetString("log_saved_media_files_for_book"), len(pageInfos), bookID)
	}
	return nil
}

// saveBookBookmarks 保存书籍的书签信息
func (db *StoreDatabase) saveBookBookmarks(ctx context.Context, bookID string, bookmarks model.BookMarks) error {
	if err := db.queries.DeleteBookmarksByBookID(ctx, bookID); err != nil {
		return fmt.Errorf("delete old bookmarks error: %v", err)
	}
	for _, bookmark := range bookmarks {
		params := ToSQLCCreateBookmarkParams(bookID, bookmark)
		if _, err := db.queries.CreateBookmark(ctx, params); err != nil {
			return fmt.Errorf("create bookmark %s error: %v", string(bookmark.Type), err)
		}
	}
	if config.GetCfg().Debug {
		logger.Infof(locale.GetString("log_saved_bookmarks_for_book"), len(bookmarks), bookID)
	}
	return nil
}

// CountBooks 统计真实书籍，不加载书目及其关联数据。
func (db *StoreDatabase) CountBooks(stores []string) (int, error) {
	db.mu.RLock()
	defer db.mu.RUnlock()
	// 两种数据库共用一个数组参数，避免动态拼接占位符。
	data, err := json.Marshal(stores)
	if err != nil {
		return 0, err
	}
	n, err := db.queries.CountBooks(context.Background(), string(data))
	return int(n), err
}

// ListBooks 完整书库固定三次查询，保留页面及书签顺序。
func (db *StoreDatabase) ListBooks() ([]*model.Book, error) { return db.listBooks(true, true) }

// ListBookIndex 目录和导航不加载页面，只有展示阅读进度时批量读取书签。
func (db *StoreDatabase) ListBookIndex(withMarks bool) ([]*model.Book, error) {
	return db.listBooks(false, withMarks)
}

// listBooks 同一读锁内按书籍 ID 关联结果，避免对每本书单独查询。
func (db *StoreDatabase) listBooks(withPages, withMarks bool) ([]*model.Book, error) {
	if err := db.CheckDBQueries(); err != nil {
		return nil, err
	}
	db.mu.RLock()
	defer db.mu.RUnlock()
	ctx := context.Background()
	rows, err := db.queries.ListBooks(ctx)
	if err != nil {
		return nil, err
	}
	books := make([]*model.Book, len(rows))
	var byID map[string]*model.Book
	if withPages || withMarks {
		byID = make(map[string]*model.Book, len(rows))
	}
	for i, row := range rows {
		books[i] = FromSQLCBook(row)
		if withPages {
			books[i].PageInfos = model.PageInfos{}
		}
		if withPages || withMarks {
			byID[row.BookID] = books[i]
		}
	}
	// PostgreSQL 其他连接可能在两次查询间插入书籍，本次只关联首批已读取的 ID。
	if withMarks {
		marks, err := db.queries.ListBookmarks(ctx)
		if err != nil {
			return nil, err
		}
		for _, m := range marks {
			if b := byID[m.BookID]; b != nil {
				b.BookMarks = append(b.BookMarks, FromSQLCBookmark(m))
			}
		}
	}
	if withPages {
		pages, err := db.queries.ListPageInfos(ctx)
		if err != nil {
			return nil, err
		}
		for _, p := range pages {
			if b := byID[p.BookID]; b != nil {
				b.PageInfos = append(b.PageInfos, FromSQLCPageInfo(p))
			}
		}
	}
	return books, nil
}

// GetBook 根据ID获取书籍信息
func (db *StoreDatabase) GetBook(bookID string) (*model.Book, error) {
	if err := db.CheckDBQueries(); err != nil {
		return nil, err
	}
	db.mu.RLock()
	defer db.mu.RUnlock()
	return db.getBook(bookID, true)
}

// getBook 重扫替换只需要阅读状态，读取详情才加载旧页面。
func (db *StoreDatabase) getBook(bookID string, withPages bool) (*model.Book, error) {
	ctx := context.Background()
	// 查询书籍基本信息
	sqlcBook, err := db.queries.GetBookByID(ctx, bookID)
	if err != nil {
		return nil, err
	}
	book := FromSQLCBook(sqlcBook)
	if withPages {
		pages, err := db.queries.GetPageInfosByBookID(ctx, bookID)
		if err != nil {
			return nil, err
		}
		book.PageInfos = FromSQLCPageInfos(pages)
	}
	bookmarksSQL, err := db.queries.ListBookmarksByBookID(ctx, sqlcBook.BookID)
	if err != nil {
		return nil, err
	}
	book.BookMarks = FromSQLCBookmarks(bookmarksSQL)
	return book, nil
}

// GenerateBookGroup 复用内存书库的分组规则；临时 Store 仅计算拓扑，不写 JSON。
func (db *StoreDatabase) GenerateBookGroup() error {
	if err := db.CheckDBQueries(); err != nil {
		return err
	}
	db.groupsMu.Lock()
	defer db.groupsMu.Unlock()
	books, err := db.ListBookIndex(true)
	if err != nil {
		return err
	}
	ids, err := model.NewStoreBookIDIndex(db, books)
	if err != nil {
		return err
	}
	stores := map[string]*store.Store{}
	for _, book := range books {
		s := stores[book.StoreUrl]
		if s == nil {
			s = &store.Store{StoreInfo: store.StoreInfo{BackendURL: book.StoreUrl}}
			stores[book.StoreUrl] = s
		}
		s.BookMap.Store(book.BookID, book)
	}
	var groups []*model.Book
	for _, s := range stores {
		if err := s.GenerateBookGroup(ids); err != nil {
			return err
		}
		for _, value := range s.BookMap.Range {
			book := value.(*model.Book)
			if book.Type == model.TypeBooksGroup && book.RemoteBookID == "" {
				groups = append(groups, book)
			}
		}
	}
	// 计算或写入失败时保留旧拓扑，不向读者暴露半份书组。
	return db.write(func(tx *StoreDatabase) error {
		for _, book := range books {
			if book.Type == model.TypeBooksGroup && book.RemoteBookID == "" {
				if err := tx.deleteBook(book.BookID); err != nil {
					return err
				}
			}
		}
		for _, group := range groups {
			if err := tx.storeBook(group); err != nil {
				return err
			}
		}
		return nil
	})
}

// DeleteBook 删除书籍信息
func (db *StoreDatabase) DeleteBook(bookID string) error {
	return db.write(func(tx *StoreDatabase) error { return tx.deleteBook(bookID) })
}

func (db *StoreDatabase) deleteBook(bookID string) error {
	if err := db.CheckDBQueries(); err != nil {
		return err
	}
	ctx := context.Background()
	// 清理书籍信息
	err := db.queries.DeleteBook(ctx, bookID)
	if err != nil {
		return fmt.Errorf("DeleteBook error: %v", err)
	}
	// 清理书籍相关的媒体文件记录
	err = db.queries.DeletePageInfosByBookID(ctx, bookID)
	if err != nil {
		return fmt.Errorf("DeleteBook media files error: %v", err)
	}
	if err := db.queries.DeleteBookmarksByBookID(ctx, bookID); err != nil {
		return fmt.Errorf("DeleteBook bookmarks error: %v", err)
	}
	return nil
}

// ReserveBookIDs 软删除行仍受唯一约束保护，仅查询占位所需的身份字段。
func (db *StoreDatabase) ReserveBookIDs(ids *model.BookIDIndex) error {
	db.mu.RLock()
	defer db.mu.RUnlock()
	rows, err := db.connection.Query("SELECT book_id, store_url, book_path, type, COALESCE(remote_store_key, ''), COALESCE(remote_book_id, '') FROM books WHERE deleted = TRUE")
	if err != nil {
		return err
	}
	defer rows.Close()
	for rows.Next() {
		var b model.BookInfo
		if err := rows.Scan(&b.BookID, &b.StoreUrl, &b.BookPath, &b.Type, &b.RemoteStoreKey, &b.RemoteBookID); err != nil {
			return err
		}
		if err := ids.Reserve(&b); err != nil {
			return err
		}
	}
	return rows.Err()
}
