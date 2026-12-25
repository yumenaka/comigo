package epub

import (
	"archive/zip"
	"bytes"
	"encoding/base64"
	"encoding/xml"
	"errors"
	"io"
	"strings"
	"testing"
)

// 验证生成 EPUB 时会转义元数据并清理图片文件名。
func TestGenerateEscapesMetadataAndSanitizesImageNames(t *testing.T) {
	imageData, err := base64.StdEncoding.DecodeString("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAFgwJ/lD9q2wAAAABJRU5ErkJggg==")
	if err != nil {
		t.Fatal(err)
	}

	bookData := CreateBookData("book&1", "A & B EPUB", "Tom & Jerry")
	read := func(int) (string, []byte, error) { return "001 & cover.png", imageData, nil }

	generator, err := NewGenerator()
	if err != nil {
		t.Fatal(err)
	}

	var buf bytes.Buffer
	if err := generator.Generate(&buf, bookData, 1, read); err != nil {
		t.Fatal(err)
	}

	reader, err := zip.NewReader(bytes.NewReader(buf.Bytes()), int64(buf.Len()))
	if err != nil {
		t.Fatal(err)
	}

	content := readZipFile(t, reader, "OEBPS/content.opf")
	if strings.Contains(string(content), "A & B") || !strings.Contains(string(content), "A &amp; B") {
		t.Fatalf("content.opf title was not XML-escaped:\n%s", content)
	}
	var root struct {
		XMLName xml.Name
	}
	if err := xml.Unmarshal(content, &root); err != nil {
		t.Fatalf("content.opf should be valid XML: %v", err)
	}

	readZipFile(t, reader, "OEBPS/images/image_0001.png")
	page := string(readZipFile(t, reader, "OEBPS/text/page_1.xhtml"))
	if !strings.Contains(page, `src="../images/image_0001.png"`) {
		t.Fatalf("page did not use sanitized image name:\n%s", page)
	}
}

// 读取生成包内文件，测试缺文件时直接失败。
func readZipFile(t *testing.T, reader *zip.Reader, name string) []byte {
	t.Helper()
	for _, file := range reader.File {
		if file.Name != name {
			continue
		}
		rc, err := file.Open()
		if err != nil {
			t.Fatal(err)
		}
		defer rc.Close()
		var buf bytes.Buffer
		if _, err := buf.ReadFrom(rc); err != nil {
			t.Fatal(err)
		}
		return buf.Bytes()
	}
	t.Fatalf("zip file not found: %s", name)
	return nil
}

// 验证逐页写入、缺页中止及 ZIP 最后一次刷盘失败均能传给调用者。
func TestGenerateStreamErrors(t *testing.T) {
	g, err := NewGenerator()
	if err != nil {
		t.Fatal(err)
	}
	var buf bytes.Buffer
	book := CreateBookData("id", "book", "author")
	read := func(i int) (string, []byte, error) {
		if i == 1 {
			if buf.Len() == 0 {
				t.Fatal("没有逐页写入")
			}
			return "bad.jpg", nil, io.ErrUnexpectedEOF
		}
		return "cover.jpg", make([]byte, 8192), nil
	}
	if err := g.Generate(&buf, book, 3, read); !errors.Is(err, io.ErrUnexpectedEOF) || !strings.Contains(err.Error(), "page 2") {
		t.Fatal(err)
	}
	if _, err := zip.NewReader(bytes.NewReader(buf.Bytes()), int64(buf.Len())); err == nil {
		t.Fatal("缺页文件仍有完整目录")
	}
	if err := g.Generate(failedOutput{}, book, 1, func(int) (string, []byte, error) { return "1.jpg", []byte{1}, nil }); !errors.Is(err, io.ErrClosedPipe) {
		t.Fatal(err)
	}
}

type failedOutput struct{}

// 模拟写出文件尾失败。
func (failedOutput) Write([]byte) (int, error) { return 0, io.ErrClosedPipe }
