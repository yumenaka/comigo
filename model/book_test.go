package model

import (
	"errors"

	"testing"
)

type bookCleanupTestStore struct {
	books map[string]*Book
	StoreInterface
}

func (s *bookCleanupTestStore) GetBook(id string) (*Book, error) {
	if b, ok := s.books[id]; ok {
		return b, nil
	}
	return nil, errors.New("book not found")
}

func withBookCleanupTestStore(t *testing.T, store *bookCleanupTestStore) {
	t.Helper()
	originalStore := IStore
	IStore = store
	t.Cleanup(func() {
		IStore = originalStore
	})
}

// 验证视图排序使用副本，不会修改原始页面顺序。
func TestCloneForViewSortDoesNotMutateOriginalPages(t *testing.T) {
	book := &Book{
		PageInfos: PageInfos{
			{Name: "002.jpg"},
			{Name: "001.jpg"},
		},
	}

	clone := book.CloneForView()
	clone.SortPages("filename")

	if clone.PageInfos[0].Name != "001.jpg" {
		t.Fatalf("clone first page = %q, want sorted page", clone.PageInfos[0].Name)
	}
	if book.PageInfos[0].Name != "002.jpg" {
		t.Fatalf("original first page = %q, want original order", book.PageInfos[0].Name)
	}
}

// 验证图片反向排序会按页码倒序排列。
func TestSortImagesReverseOrder(t *testing.T) {
	pages := PageInfos{
		{Name: "001.jpg", Size: 1},
		{Name: "003.jpg", Size: 3},
		{Name: "002.jpg", Size: 2},
	}

	pages.SortImages("filename_reverse")
	if pages[0].Name != "003.jpg" || pages[1].Name != "002.jpg" || pages[2].Name != "001.jpg" {
		t.Fatalf("filename_reverse order = %#v", pages)
	}

	pages.SortImages("filesize_reverse")
	if pages[0].Size != 1 || pages[1].Size != 2 || pages[2].Size != 3 {
		t.Fatalf("filesize_reverse order = %#v", pages)
	}
}

// TestGroupCoverSkipsMissingChild 首个子书失效后仍使用后续子书的有效封面。
func TestGroupCoverSkipsMissingChild(t *testing.T) {
	group := &Book{BookInfo: BookInfo{BookID: "group", Type: TypeBooksGroup, ChildBooksID: []string{"missing", "group", "valid"}}}
	withBookCleanupTestStore(t, &bookCleanupTestStore{books: map[string]*Book{"group": group, "valid": {BookInfo: BookInfo{BookID: "valid", Type: TypePDF}}}})
	if cover := group.GetCover(); cover.Name != "1.jpg" {
		t.Fatalf("有效子书封面被失效条目遮住: %+v", cover)
	}
	group.ChildBooksID = []string{"missing"}
	if cover := group.GetCover(); cover.Name != "unknown.png" {
		t.Fatalf("无有效子书时应保留占位图: %+v", cover)
	}
}
