package model

import (
	"sort"
	"time"

	"github.com/yumenaka/comigo/tools"
)

// BookInfos 表示 BookInfo 的列表，排序用
type BookInfos []BookInfo

// SortBooks 最近阅读从调用方已有的书目快照取自动书签，排序过程不再访问存储。
func (s BookInfos) SortBooks(sortBy string, books ...*Book) {
	var lessFunc func(i, j int) bool
	switch sortBy {
	case "filename_reverse":
		lessFunc = func(i, j int) bool {
			return tools.Compare(s[j].Title, s[i].Title)
		}
	case "filesize":
		lessFunc = func(i, j int) bool {
			return compareByFileSize(s[i], s[j])
		}
	case "filesize_reverse":
		lessFunc = func(i, j int) bool {
			return compareByFileSize(s[j], s[i])
		}
	case "modify_time": // 根据修改时间排序 从新到旧
		lessFunc = func(i, j int) bool {
			return s[i].Modified.After(s[j].Modified)
		}
	case "last_read":
		lastReadTimes := make(map[string]time.Time, len(books))
		for _, b := range books {
			lastReadTimes[b.BookID] = b.GetLastReadTime()
		} // 根据最后阅读时间排序 从新到旧。没有阅读记录的书籍按照修改时间排序

		lessFunc = func(i, j int) bool {
			iLastReadTime := lastReadTimes[s[i].BookID]
			jLastReadTime := lastReadTimes[s[j].BookID]
			iHasRead := !iLastReadTime.IsZero()
			jHasRead := !jLastReadTime.IsZero()
			if iHasRead != jHasRead {
				return iHasRead
			}
			if iHasRead && !iLastReadTime.Equal(jLastReadTime) {
				return iLastReadTime.After(jLastReadTime)
			}
			return s[i].Modified.After(s[j].Modified)
		}
	case "modify_time_reverse": // 根据修改时间排序 从旧到新
		lessFunc = func(i, j int) bool {
			return s[i].Modified.Before(s[j].Modified)
		}
	case "author":
		lessFunc = func(i, j int) bool {
			return tools.Compare(s[i].Author, s[j].Author)
		}
	case "author_reverse":
		lessFunc = func(i, j int) bool {
			return tools.Compare(s[j].Author, s[i].Author)
		}
	default:
		lessFunc = func(i, j int) bool {
			return tools.Compare(s[i].Title, s[j].Title)
		}
	}
	//  Go 1.8 及以上版本的 sort.Slice 函数。简化排序逻辑，无需再实现 Len、Less 和 Swap 方法。
	sort.SliceStable(s, lessFunc)
}

// compareByFileSize 按文件大小比较两个 BookInfo
func compareByFileSize(a, b BookInfo) bool {
	// 如果其中一本是书籍组，比较子书籍数量
	if a.Type == TypeBooksGroup || b.Type == TypeBooksGroup {
		if a.Type == TypeBooksGroup && b.Type == TypeBooksGroup {
			return a.ChildBooksNum > b.ChildBooksNum
		}
		return a.Type == TypeBooksGroup
	}
	// 如果其中一本是文件夹，比较页数
	if a.Type == TypeDir || b.Type == TypeDir {
		if a.Type == TypeDir && b.Type == TypeDir {
			return a.PageCount > b.PageCount
		}
		return a.Type == TypeDir
	}
	// 一般情况下，直接比较文件大小
	return a.FileSize > b.FileSize
}

type StoreBookInfo struct {
	StoreUrl     string    `json:"-"` // 书库真实路径只用于服务端分组匹配，普通 JSON 不输出
	DisplayName  string    `json:"display_name"`
	IsRemote     bool      `json:"is_remote"`
	ChildBookNum int       `json:"child_book_num"`
	BookInfos    BookInfos `json:"book_infos"`
}
