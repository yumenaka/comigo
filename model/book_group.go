package model

import (
	"iter"

	"github.com/yumenaka/comigo/tools/logger"
)

// GenerateBookGroup 重新生成书组
func GenerateBookGroup() {
	if err := IStore.GenerateBookGroup(); err != nil {
		logger.Infof("%s", err)
	}
}

// GroupBooks 按子书顺序展开书组，旧索引中的重复引用或环只访问一次，找封面时可提前停止。
func (b *BookInfo) GroupBooks(lookup func(string) *Book) iter.Seq[*Book] {
	return func(yield func(*Book) bool) {
		seen := map[string]bool{b.BookID: true}
		var visit func([]string) bool
		visit = func(ids []string) bool {
			for _, id := range ids {
				if seen[id] {
					continue
				}
				seen[id] = true
				child := lookup(id)
				if child == nil || child.Deleted || child.StoreUrl != b.StoreUrl {
					continue
				}
				if child.Type == TypeBooksGroup {
					if !visit(child.ChildBooksID) {
						return false
					}
				} else if !yield(child) {
					return false
				}
			}
			return true
		}
		visit(b.ChildBooksID)
	}
}
