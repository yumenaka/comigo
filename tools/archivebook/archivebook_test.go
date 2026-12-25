package archivebook

import (
	"archive/tar"
	"bytes"
	"testing"
)

// 同路径换流不能复用上一份压缩包的内容。
func TestReadPageUsesCurrentStream(t *testing.T) {
	for _, v := range []byte("AB") {
		var buf bytes.Buffer
		tw := tar.NewWriter(&buf)
		if err := tw.WriteHeader(&tar.Header{Name: "1.jpg", Size: 1, Mode: 0600}); err != nil {
			t.Fatal(err)
		}
		if _, err := tw.Write([]byte{v}); err != nil {
			t.Fatal(err)
		}
		// 同名后续条目不能覆盖已命中的第一页。
		if err := tw.WriteHeader(&tar.Header{Name: "1.jpg", Size: 0, Mode: 0600}); err != nil {
			t.Fatal(err)
		}
		if err := tw.Close(); err != nil {
			t.Fatal(err)
		}
		data, err := ReadPage(t.Context(), "sample.tar", bytes.NewReader(buf.Bytes()), "1.jpg", Options{})
		if err != nil || !bytes.Equal(data, []byte{v}) {
			t.Fatalf("版本 %c: %v %v", v, data, err)
		}
	}
}

// 同大小、同时间或等值文件名的页面在逆序下仍保持原顺序。
func TestStableReverse(t *testing.T) {
	for _, order := range []string{"filename_reverse", "filesize_reverse", "modify_time_reverse"} {
		pages := []Page{{Name: "1", PageNum: 1}, {Name: "01", PageNum: 2}, {Name: "001", PageNum: 3}}
		SortPages(pages, order)
		for i, p := range pages {
			if p.PageNum != i+1 {
				t.Fatal(order, pages)
			}
		}
	}
}
