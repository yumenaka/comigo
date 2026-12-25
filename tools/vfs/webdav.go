package vfs

import (
	"bytes"
	"fmt"
	"io"
	"io/fs"
	"net/url"
	"path"
	"strings"
	"sync"
	"time"

	"github.com/studio-b12/gowebdav"
	"github.com/yumenaka/comigo/assets/locale"
	"github.com/yumenaka/comigo/tools/logger"
)

// WebDAVFS WebDAV 文件系统实现
type WebDAVFS struct {
	client   *gowebdav.Client
	baseURL  string
	basePath string // WebDAV 服务器上的基础路径
	options  Options
}

// NewWebDAVFS 创建 WebDAV 文件系统实例
// urlStr 格式: webdav://user:pass@host:port/path 或 davs://user:pass@host:port/path
func NewWebDAVFS(urlStr string, opts ...Options) (*WebDAVFS, error) {
	// 解析 URL
	parsedURL, err := url.Parse(urlStr)
	if err != nil {
		return nil, fmt.Errorf("无法解析 WebDAV URL: %w", err)
	}

	// 确定协议
	scheme := parsedURL.Scheme
	if scheme == "webdav" || scheme == "dav" {
		scheme = "http"
	} else if scheme == "davs" {
		scheme = "https"
	}

	// 构建服务器 URL（不包含路径）
	serverURL := fmt.Sprintf("%s://%s", scheme, parsedURL.Host)

	// 获取基础路径
	basePath := parsedURL.Path
	if basePath == "" {
		basePath = "/"
	}
	// 确保路径以 / 开头
	if !strings.HasPrefix(basePath, "/") {
		basePath = "/" + basePath
	}
	// 移除尾部的 /（除非是根路径）
	if basePath != "/" {
		basePath = strings.TrimSuffix(basePath, "/")
	}

	// 获取认证信息
	username := ""
	password := ""
	if parsedURL.User != nil {
		username = parsedURL.User.Username()
		password, _ = parsedURL.User.Password()
	}

	// 创建 WebDAV 客户端
	client := gowebdav.NewClient(serverURL, username, password)

	// 设置超时
	options := DefaultOptions()
	if len(opts) > 0 {
		options = opts[0]
	}
	client.SetTimeout(time.Duration(options.Timeout) * time.Second)

	// 测试连接
	_, err = client.ReadDir(basePath)
	if err != nil {
		return nil, fmt.Errorf("无法连接 WebDAV 服务器: %w", err)
	}

	wfs := &WebDAVFS{
		client:   client,
		baseURL:  urlStr,
		basePath: basePath,
		options:  options,
	}

	if options.Debug {
		logger.Infof(locale.GetString("log_webdav_filesystem_connected"), serverURL, basePath)
	}

	return wfs, nil
}

// resolvePath 将相对路径解析为 WebDAV 服务器上的完整路径
func (w *WebDAVFS) resolvePath(p string) string {
	// 如果是绝对路径（以 / 开头），检查是否已经包含 basePath
	if strings.HasPrefix(p, "/") {
		if strings.HasPrefix(p, w.basePath) {
			return p
		}
		// 绝对路径但不包含 basePath，需要拼接
		return path.Join(w.basePath, p)
	}
	// 相对路径，直接拼接
	return path.Join(w.basePath, p)
}

// Open 大文件按需读取，小文件一次下载，片段仅在当前打开期间复用。
func (w *WebDAVFS) Open(p string) (File, error) {
	info, err := w.Stat(p)
	if err != nil {
		return nil, err
	}
	f := &webDAVFile{info: info}
	if w.options.UseRangeRequests && info.Size() >= 1<<20 {
		f.ReaderAtSeeker = NewRangeReaderAtSeeker(w.client, w.resolvePath(p), info.Size(), w.options.Debug)
	} else {
		data, err := w.ReadFile(p)
		if err != nil {
			return nil, err
		}
		f.ReaderAtSeeker = bytes.NewReader(data)
	}
	return f, nil
}

// Stat 获取文件信息
func (w *WebDAVFS) Stat(p string) (FileInfo, error) {
	fullPath := w.resolvePath(p)
	info, err := w.client.Stat(fullPath)
	if err != nil {
		return nil, fmt.Errorf("无法获取 WebDAV 文件信息 %s: %w", fullPath, err)
	}
	return info, nil
}

// ReadDir 读取目录
func (w *WebDAVFS) ReadDir(p string) ([]DirEntry, error) {
	fullPath := w.resolvePath(p)
	files, err := w.client.ReadDir(fullPath)
	if err != nil {
		return nil, fmt.Errorf("无法读取 WebDAV 目录 %s: %w", fullPath, err)
	}

	entries := make([]DirEntry, len(files))
	for i, f := range files {
		entries[i] = fs.FileInfoToDirEntry(f)
	}
	return entries, nil
}

// ReadFile 读取远端当前内容。
func (w *WebDAVFS) ReadFile(p string) ([]byte, error) { return w.client.Read(w.resolvePath(p)) }

// BaseURL 返回基础 URL
func (w *WebDAVFS) BaseURL() string {
	return w.baseURL
}

// Close gowebdav 无需显式关闭。
func (w *WebDAVFS) Close() error { return nil }

// IsRemote 返回是否为远程文件系统
func (w *WebDAVFS) IsRemote() bool {
	return true
}

// JoinPath 连接路径（使用 URL 风格的路径分隔符）
func (w *WebDAVFS) JoinPath(elem ...string) string {
	return path.Join(elem...)
}

// RelPath 计算相对路径
func (w *WebDAVFS) RelPath(basePath, targetPath string) (string, error) {
	// 确保路径格式一致
	basePath = path.Clean(basePath)
	targetPath = path.Clean(targetPath)

	// 如果 basePath 是 "." 或 ""，表示根目录，直接返回 targetPath
	if basePath == "." || basePath == "" {
		// 移除开头的 "./" 或 "/"
		rel := strings.TrimPrefix(targetPath, "./")
		rel = strings.TrimPrefix(rel, "/")
		if rel == "" {
			rel = "."
		}
		return rel, nil
	}

	// 确保 basePath 以 "/" 结尾以便正确匹配
	basePathWithSlash := basePath
	if !strings.HasSuffix(basePathWithSlash, "/") {
		basePathWithSlash = basePathWithSlash + "/"
	}

	// 如果 targetPath 以 basePath 或 basePathWithSlash 开头
	if strings.HasPrefix(targetPath, basePathWithSlash) {
		rel := strings.TrimPrefix(targetPath, basePathWithSlash)
		if rel == "" {
			rel = "."
		}
		return rel, nil
	}

	if strings.HasPrefix(targetPath, basePath) {
		rel := strings.TrimPrefix(targetPath, basePath)
		rel = strings.TrimPrefix(rel, "/")
		if rel == "" {
			rel = "."
		}
		return rel, nil
	}

	// 如果 targetPath 不以 basePath 开头，无法计算相对路径
	return "", fmt.Errorf("目标路径 %s 不在基础路径 %s 下", targetPath, basePath)
}

// Exists 检查路径是否存在
func (w *WebDAVFS) Exists(p string) (bool, error) {
	fullPath := w.resolvePath(p)
	_, err := w.client.Stat(fullPath)
	if err != nil {
		// 检查是否是 404 错误
		if strings.Contains(err.Error(), "404") || strings.Contains(err.Error(), "not found") {
			return false, nil
		}
		return false, err
	}
	return true, nil
}

// IsDir 检查是否为目录
func (w *WebDAVFS) IsDir(p string) (bool, error) {
	fullPath := w.resolvePath(p)
	info, err := w.client.Stat(fullPath)
	if err != nil {
		return false, err
	}
	return info.IsDir(), nil
}

// RangeReaderAtSeeker 基于 HTTP Range 请求的 ReaderAtSeeker 实现
// 支持按需下载文件片段，避免下载整个文件
type RangeReaderAtSeeker struct {
	client       *gowebdav.Client
	path         string
	size         int64
	pos          int64
	start        int64         // 最近一次定位的位置
	stream       io.ReadCloser // 连续下载时复用的响应体
	mu           sync.Mutex
	offset       int64
	fragment     []byte // 一个打开的文件最多保留一个 256 KiB 片段。
	fragmentSize int64  // 片段大小（256KB）
	debug        bool
}

// NewRangeReaderAtSeeker 创建新的 RangeReaderAtSeeker
func NewRangeReaderAtSeeker(client *gowebdav.Client, path string, size int64, debug bool) *RangeReaderAtSeeker {
	return &RangeReaderAtSeeker{
		client:       client,
		path:         path,
		size:         size,
		pos:          0,
		fragmentSize: 256 * 1024, // 256KB 片段大小
		debug:        debug,
	}
}

// getFragment 使用当前读者的片段缓存。gowebdav 对不支持 Range 的服务会跳过前缀。
func (r *RangeReaderAtSeeker) getFragment(off int64) ([]byte, error) {
	offset := off / r.fragmentSize * r.fragmentSize
	r.mu.Lock()
	defer r.mu.Unlock()
	if r.fragment == nil || offset != r.offset {
		length := min(r.fragmentSize, r.size-offset)
		if r.debug {
			logger.Infof(locale.GetString("log_webdav_download_range"), r.path, offset, offset+length-1)
		}
		reader, err := r.client.ReadStreamRange(r.path, offset, length)
		if err != nil {
			return nil, err
		}
		defer reader.Close()
		data := make([]byte, length)
		if _, err := io.ReadFull(reader, data); err != nil {
			return nil, err
		}
		r.offset, r.fragment = offset, data
	}
	return r.fragment[off-offset:], nil
}

// ReadAt 每轮完整读到片段或返回错误，避免短读后原地循环。
func (r *RangeReaderAtSeeker) ReadAt(p []byte, off int64) (n int, err error) {
	if off < 0 {
		return 0, fmt.Errorf("无效的偏移量: %d", off)
	}
	for n < len(p) {
		pos := off + int64(n)
		if pos >= r.size {
			return n, io.EOF
		}
		data, err := r.getFragment(pos)
		if err != nil {
			return n, err
		}
		n += copy(p[n:], data)
	}
	return n, nil
}

// Seek 实现 io.Seeker 接口
func (r *RangeReaderAtSeeker) Seek(offset int64, whence int) (int64, error) {
	var newPos int64
	switch whence {
	case io.SeekStart:
		newPos = offset
	case io.SeekCurrent:
		newPos = r.pos + offset
	case io.SeekEnd:
		newPos = r.size + offset
	default:
		return 0, fmt.Errorf("无效的 whence 值: %d", whence)
	}

	if newPos < 0 {
		return 0, fmt.Errorf("无效的偏移量: %d", newPos)
	}
	if newPos != r.pos {
		if err := r.Close(); err != nil {
			return r.pos, err
		}
		r.pos, r.start = newPos, newPos
	}
	return r.pos, nil
}

// Read 短读先走单片缓存，顺序跨片时复用一条流，避免不支持 Range 的服务反复传输前缀。
func (r *RangeReaderAtSeeker) Read(p []byte) (n int, err error) {
	if r.pos >= r.size {
		return 0, io.EOF
	}
	if r.pos/r.fragmentSize == r.start/r.fragmentSize {
		left := r.fragmentSize - r.pos%r.fragmentSize
		n, err = r.ReadAt(p[:min(int64(len(p)), left)], r.pos)
	} else {
		if r.stream == nil {
			r.stream, err = r.client.ReadStreamRange(r.path, r.pos, r.size-r.pos)
			if err != nil {
				return 0, err
			}
		}
		n, err = r.stream.Read(p)
		if err == io.EOF && r.pos+int64(n) < r.size {
			err = io.ErrUnexpectedEOF
		}
	}
	r.pos += int64(n)
	return n, err
}

// Close 定位或关闭文件时释放连续读取的 HTTP 响应。
func (r *RangeReaderAtSeeker) Close() error {
	if r.stream == nil {
		return nil
	}
	err := r.stream.Close()
	r.stream = nil
	return err
}

// OpenReaderAtSeeker 与原文件下载共享同一随机读策略。
func (w *WebDAVFS) OpenReaderAtSeeker(p string) (ReaderAtSeeker, error) { return w.Open(p) }

// GetBasePath 返回 WebDAV 基础路径。
func (w *WebDAVFS) GetBasePath() string { return w.basePath }

// webDAVFile 的大小和修改时间对应本次打开的文件。
type webDAVFile struct {
	ReaderAtSeeker
	info FileInfo
}

// Close 仅分段读取的大文件持有流。
func (f *webDAVFile) Close() error {
	if c, ok := f.ReaderAtSeeker.(io.Closer); ok {
		return c.Close()
	}
	return nil
}
func (f *webDAVFile) Stat() (FileInfo, error) { return f.info, nil }

// 确保 WebDAVFS 实现了 FileSystem 接口
var _ FileSystem = (*WebDAVFS)(nil)
