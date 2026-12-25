package model

import (
	"errors"
	"fmt"
	"slices"
	"time"

	"github.com/yumenaka/comigo/assets/locale"
)

type BookMarks []BookMark

// Updated 返回独立的书签快照。自动进度每书一条，手动书签每页一条。
func (marks BookMarks) Updated(mark BookMark, remove bool) (BookMarks, error) {
	if mark.Type != AutoMark && mark.Type != UserMark {
		return nil, errors.New(locale.GetString("err_storebookmark_unknown_type"))
	}
	next := slices.Clone(marks)
	for i, m := range next {
		if m.Type != mark.Type || ((remove || mark.Type == UserMark) && m.PageIndex != mark.PageIndex) {
			continue
		}
		if remove {
			return slices.Delete(next, i, i+1), nil
		}
		next[i] = mark
		return next, nil
	}
	if remove {
		return nil, fmt.Errorf("bookmark not found: bookID=%s, type=%s, pageIndex=%d", mark.BookID, mark.Type, mark.PageIndex)
	}
	return append(next, mark), nil
}

func (s *BookMarks) GetLastReadPage() int {
	for _, mark := range *s {
		if mark.Type == AutoMark {
			return mark.PageIndex
		}
	}
	return 0
}

func (s *BookMarks) GetLastReadTime() time.Time {
	for _, mark := range *s {
		if mark.Type == AutoMark {
			return mark.UpdatedAt
		}
	}
	return time.Time{}
}
