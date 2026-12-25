package epub

import (
	"archive/zip"
	"bytes"
	"encoding/xml"
	"fmt"
	"image"
	_ "image/gif"
	_ "image/jpeg"
	_ "image/png"
	"io"
	"mime"
	"path/filepath"
	"strings"
	"text/template"
	"time"

	_ "golang.org/x/image/webp"

	"github.com/yumenaka/comigo/assets"
	"github.com/yumenaka/comigo/assets/locale"
	"github.com/yumenaka/comigo/tools/logger"
)

// PageData 单个页面的数据
type PageData struct {
	Index     int    // 页码
	FileName  string // 文件名
	MediaType string // MIME 类型
	Width     int    // 图片宽度（用于 viewport）
	Height    int    // 图片高度（用于 viewport）
}

// BookData EPUB 书籍数据
type BookData struct {
	BookID       string     // 书籍唯一标识
	Title        string     // 书名
	Author       string     // 作者
	Language     string     // 语言
	ModifiedTime string     // 修改时间
	Pages        []PageData // 所有页面
}

// Generator EPUB 生成器
type Generator struct {
	templates map[string]*template.Template
}

// NewGenerator 创建新的 EPUB 生成器
func NewGenerator() (*Generator, error) {
	g := &Generator{
		templates: make(map[string]*template.Template),
	}

	// 加载模板文件
	templateFiles := []string{
		"epub/OEBPS/content.opf.tmpl",
		"epub/OEBPS/toc.ncx.tmpl",
		"epub/OEBPS/nav.xhtml.tmpl",
		"epub/OEBPS/page.xhtml.tmpl",
	}

	for _, tmplPath := range templateFiles {
		data, err := assets.Epub.ReadFile(tmplPath)
		if err != nil {
			return nil, fmt.Errorf("failed to read template %s: %w", tmplPath, err)
		}

		tmpl, err := template.New(filepath.Base(tmplPath)).Funcs(template.FuncMap{
			"xml":     xmlText,
			"xmlAttr": xmlAttr,
		}).Parse(string(data))
		if err != nil {
			return nil, fmt.Errorf("failed to parse template %s: %w", tmplPath, err)
		}

		g.templates[filepath.Base(tmplPath)] = tmpl
	}

	return g, nil
}

// Generate 逐页写入，失败时保留未完成的 ZIP，不为缺页的书生成目录。
func (g *Generator) Generate(w io.Writer, book BookData, count int, read func(int) (string, []byte, error)) error {
	if count == 0 {
		return fmt.Errorf("no images to generate EPUB")
	}
	zw := zip.NewWriter(w)
	// mimetype 必须是首个条目且不压缩。
	for _, path := range []string{"mimetype", "META-INF/container.xml", "OEBPS/styles.css"} {
		data, err := assets.Epub.ReadFile("epub/" + path)
		if err != nil {
			return err
		}
		if err := writeFile(zw, path, data); err != nil {
			return err
		}
	}
	book.Pages = make([]PageData, count)
	for i := range count {
		name, data, err := read(i)
		if err != nil {
			return fmt.Errorf("page %d (%s): %w", i+1, name, err)
		}
		if len(data) == 0 {
			return fmt.Errorf("page %d (%s): empty image", i+1, name)
		}
		fileName := epubImageName(i+1, name)
		width, height := getImageDimensions(data)
		page := PageData{Index: i + 1, FileName: fileName, MediaType: getMediaType(fileName), Width: width, Height: height}
		book.Pages[i] = page
		if err := g.writeTemplate(zw, "page.xhtml", fmt.Sprintf("text/page_%d.xhtml", page.Index), page); err != nil {
			return err
		}
		if err := writeFile(zw, "OEBPS/images/"+fileName, data); err != nil {
			return err
		}
	}
	// 清单仅依赖页信息，图片字节不再驻留。
	for _, name := range []string{"content.opf", "toc.ncx", "nav.xhtml"} {
		if err := g.writeTemplate(zw, name, name, book); err != nil {
			return err
		}
	}
	return zw.Close()
}

// writeTemplate 直接向压缩条目渲染页面或清单。
func (g *Generator) writeTemplate(zw *zip.Writer, name, path string, data any) error {
	entry, err := zw.Create("OEBPS/" + path)
	if err != nil {
		return err
	}
	if err := g.templates[name+".tmpl"].Execute(entry, data); err != nil {
		return fmt.Errorf("%s: %w", path, err)
	}
	return nil
}

// writeFile 图片已压缩，直接存储，避免再次压缩占用 CPU。
func writeFile(zw *zip.Writer, path string, data []byte) error {
	method := uint16(zip.Deflate)
	if path == "mimetype" || strings.HasPrefix(path, "OEBPS/images/") {
		method = zip.Store
	}
	entry, err := zw.CreateHeader(&zip.FileHeader{Name: path, Method: method})
	if err != nil {
		return err
	}
	_, err = entry.Write(data)
	return err
}

// getMediaType 根据文件扩展名获取 MIME 类型
func getMediaType(filename string) string {
	ext := strings.ToLower(filepath.Ext(filename))
	mimeType := mime.TypeByExtension(ext)
	if mimeType == "" {
		// 默认图片类型
		switch ext {
		case ".jpg", ".jpeg":
			return "image/jpeg"
		case ".png":
			return "image/png"
		case ".gif":
			return "image/gif"
		case ".webp":
			return "image/webp"
		case ".svg":
			return "image/svg+xml"
		default:
			return "application/octet-stream"
		}
	}
	return mimeType
}

// xmlText 转义 XML 文本节点内容，避免书名等元数据里的 & 破坏 OPF/NCX/XHTML。
func xmlText(value any) string {
	var buf bytes.Buffer
	_ = xml.EscapeText(&buf, []byte(fmt.Sprint(value)))
	return buf.String()
}

// xmlAttr 转义 XML 双引号属性值；路径已安全化，这里兜住标题、ID 等属性内容。
func xmlAttr(value any) string {
	return strings.ReplaceAll(xmlText(value), `"`, "&#34;")
}

// epubImageName 生成 EPUB 内部图片名，原始文件名只用于读取文件，不直接写入包内路径。
func epubImageName(index int, filename string) string {
	ext := strings.ToLower(filepath.Ext(filename))
	if ext == "" {
		ext = ".jpg"
	}
	return fmt.Sprintf("image_%04d%s", index, ext)
}

// getImageDimensions 从图片数据获取尺寸
func getImageDimensions(data []byte) (width, height int) {
	// 默认尺寸（当无法解析图片时使用）
	defaultWidth, defaultHeight := 1600, 2400

	if len(data) == 0 {
		return defaultWidth, defaultHeight
	}

	reader := bytes.NewReader(data)
	config, _, err := image.DecodeConfig(reader)
	if err != nil {
		logger.Infof(locale.GetString("log_failed_to_decode_image_config_epub"), err)
		return defaultWidth, defaultHeight
	}

	return config.Width, config.Height
}

// CreateBookData 从书籍信息创建 BookData
func CreateBookData(bookID, title, author string) BookData {
	return BookData{BookID: bookID, Title: title, Author: author, Language: "en", ModifiedTime: time.Now().UTC().Format(time.RFC3339)}
}
