package comigo_remote

import (
	"bytes"
	"context"
	"encoding/base64"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"net/http"
	"net/http/cookiejar"
	"net/url"
	"path"
	"strings"
	"sync"
	"time"

	"github.com/yumenaka/comigo/assets/locale"
	"github.com/yumenaka/comigo/config"
	"github.com/yumenaka/comigo/model"
	"github.com/yumenaka/comigo/tools/logger"
)

const RemoteStoreQuery = "remote_store"

// Client 访问另一个 Comigo 服务，负责登录态和 BasePath 拼接。
type Client struct {
	baseURL  *url.URL
	username string
	password string
	http     *http.Client
	loginMu  sync.Mutex
	session  int
}

type successBody struct {
	Data json.RawMessage `json:"data"`
}

type serverInfoBody struct {
	Version string `json:"Version"`
}

// ShelfKey 生成远端顶级书库的本地内部标识。
// 旧版 Comigo top-shelf 不输出真实 StoreUrl，只能用远端主页、顺序和显示名稳定区分。
func ShelfKey(storeURL string, shelf model.StoreBookInfo, index int) string {
	publicBase, err := PublicBaseURL(storeURL)
	if err != nil {
		publicBase = storeURL
	}
	raw := fmt.Sprintf("%s\x00%d\x00%s", publicBase, index, shelf.DisplayName)
	return base64.RawURLEncoding.EncodeToString([]byte(raw))
}

// PublicBaseURL 返回不含账号密码的远端 Comigo 主页 URL。
func PublicBaseURL(storeURL string) (string, error) {
	parsedURL, err := url.Parse(storeURL)
	if err != nil {
		return "", err
	}
	if parsedURL.Scheme != "http" && parsedURL.Scheme != "https" {
		return "", fmt.Errorf("not a Comigo URL: %s", storeURL)
	}
	parsedURL.User = nil
	parsedURL.RawQuery = ""
	parsedURL.Fragment = ""
	parsedURL.Path = strings.TrimRight(parsedURL.Path, "/")
	if parsedURL.Path == "/" {
		parsedURL.Path = ""
	}
	return parsedURL.String(), nil
}

// StoreKey 生成公开、稳定、短于原始 URL 的远端书库标识。
func StoreKey(storeURL string) (string, error) {
	publicBase, err := PublicBaseURL(storeURL)
	if err != nil {
		return "", err
	}
	return base64.RawURLEncoding.EncodeToString([]byte(publicBase)), nil
}

// MatchStoreByKey 从当前配置的书库列表中找到 remote_store 对应的远端 Comigo URL。
func MatchStoreByKey(storeURLs []string, key string) (string, error) {
	for _, storeURL := range storeURLs {
		gotKey, err := StoreKey(storeURL)
		if err == nil && gotKey == key {
			return storeURL, nil
		}
	}
	return "", fmt.Errorf("remote store not found: %s", key)
}

// NewClient 创建远端 Comigo 客户端。URL 中的 userinfo 用于远端登录。
func NewClient(storeURL string, timeoutSeconds int) (*Client, error) {
	parsedURL, err := url.Parse(storeURL)
	if err != nil {
		return nil, err
	}
	publicBase, err := PublicBaseURL(storeURL)
	if err != nil {
		return nil, err
	}
	baseURL, err := url.Parse(publicBase)
	if err != nil {
		return nil, err
	}
	jar, err := cookiejar.New(nil)
	if err != nil {
		return nil, err
	}
	timeout := time.Duration(timeoutSeconds) * time.Second
	if timeout <= 0 {
		timeout = 20 * time.Second
	}
	client := &Client{
		baseURL: baseURL,
		http: &http.Client{
			Jar:     jar,
			Timeout: timeout,
		},
	}
	if parsedURL.User != nil {
		client.username = parsedURL.User.Username()
		client.password, _ = parsedURL.User.Password()
	}
	return client, nil
}

// UnsupportedVersionError 明确拒绝低于数据格式支持下限或没有有效版本的远端。
type UnsupportedVersionError struct{ Version string }

// Error 返回可直接展示给用户的版本要求，不暴露远端登录凭据。
func (e *UnsupportedVersionError) Error() string {
	return fmt.Sprintf(locale.GetString("err_remote_comigo_unsupported_version"), e.Version, config.GetMinSupportedVersion())
}

// CheckVersion 使用与本地数据相同的最低支持版本，不探测或兼容旧版接口。
func (c *Client) CheckVersion() error {
	version, err := c.GetServerVersion()
	if err != nil {
		return err
	}
	if !config.SupportsBookVersion(version) {
		return &UnsupportedVersionError{Version: version}
	}
	return nil
}

// GetTopShelf 获取远端顶层书架。
func (c *Client) GetTopShelf(sortBy string) ([]model.StoreBookInfo, error) {
	if err := c.CheckVersion(); err != nil {
		return nil, err
	}
	query := url.Values{}
	if sortBy != "" {
		query.Set("sort_by", sortBy)
	}
	data, _, err := c.doBytes(http.MethodGet, "/api/top-shelf", query, nil, "")
	if err != nil {
		return nil, err
	}
	var shelves []model.StoreBookInfo
	return shelves, json.Unmarshal(data, &shelves)
}

// GetBook 获取远端书籍详情。
func (c *Client) GetBook(remoteBookID string, sortBy string) (*model.Book, error) {
	query := url.Values{}
	if sortBy != "" {
		query.Set("sort_by", sortBy)
	}
	data, _, err := c.doBytes(http.MethodGet, "/api/books/"+url.PathEscape(remoteBookID), query, nil, "")
	if err != nil {
		return nil, err
	}
	var body successBody
	if err := json.Unmarshal(data, &body); err != nil {
		return nil, err
	}
	if len(body.Data) == 0 {
		return nil, errors.New("remote get-book response has no data")
	}
	var book model.Book
	if err := json.Unmarshal(body.Data, &book); err != nil {
		return nil, err
	}
	return &book, nil
}

// GetServerVersion 获取远端 Comigo 的明确版本字段。
func (c *Client) GetServerVersion() (string, error) {
	data, _, err := c.doBytes(http.MethodGet, "/api/server", nil, nil, "")
	if err != nil {
		return "", err
	}
	var body serverInfoBody
	if err := json.Unmarshal(data, &body); err != nil {
		return "", err
	}
	return strings.TrimSpace(body.Version), nil
}

// GetAllBookmarks 获取远端所有书签。
func (c *Client) GetAllBookmarks() ([]model.BookinfoWithBookMark, error) {
	data, _, err := c.doBytes(http.MethodGet, "/api/bookmarks", nil, nil, "")
	if err != nil {
		return nil, err
	}
	var bookmarks []model.BookinfoWithBookMark
	return bookmarks, json.Unmarshal(data, &bookmarks)
}

// GetBytes 代理远端二进制 API。
func (c *Client) GetBytes(apiPath string, query url.Values) ([]byte, string, error) {
	return c.doBytes(http.MethodGet, apiPath, query, nil, "")
}

// PostJSON 代理远端 JSON POST。
func (c *Client) PostJSON(apiPath string, payload []byte) ([]byte, string, error) {
	return c.doBytes(http.MethodPost, apiPath, nil, payload, "application/json")
}

// Delete 代理远端 DELETE。
func (c *Client) Delete(apiPath string, query url.Values) ([]byte, string, error) {
	return c.doBytes(http.MethodDelete, apiPath, query, nil, "")
}

// GetResponse 将下游取消信号传给上游，响应体由调用者关闭。
func (c *Client) GetResponse(ctx context.Context, apiPath string, query url.Values, headers http.Header) (*http.Response, error) {
	return c.request(ctx, http.MethodGet, apiPath, query, nil, "", headers)
}

// doBytes 用于需要解析完整响应的接口。
func (c *Client) doBytes(method, apiPath string, query url.Values, body []byte, contentType string) ([]byte, string, error) {
	resp, err := c.request(context.Background(), method, apiPath, query, body, contentType, nil)
	if err != nil {
		return nil, "", err
	}
	defer resp.Body.Close()
	defer c.startWaitLog(method, apiPath+" body", time.Now())()
	data, err := io.ReadAll(resp.Body)
	return data, resp.Header.Get("Content-Type"), err
}

// request 在首次访问及首次 401 时建立会话，重试时重新构造请求体。
func (c *Client) request(ctx context.Context, method, apiPath string, query url.Values, body []byte, contentType string, headers http.Header) (*http.Response, error) {
	var session int
	for attempt := 0; ; attempt++ {
		if c.username != "" {
			var err error
			session, err = c.login(ctx, session)
			if err != nil {
				return nil, err
			}
		}
		req, err := http.NewRequestWithContext(ctx, method, c.apiURL(apiPath, query), bytes.NewReader(body))
		if err != nil {
			return nil, err
		}
		if headers != nil {
			req.Header = headers.Clone()
		}
		if contentType != "" {
			req.Header.Set("Content-Type", contentType)
		}
		resp, err := c.doHTTP(req, method, apiPath)
		if err != nil {
			return nil, err
		}
		if resp.StatusCode >= 200 && resp.StatusCode < 300 {
			return resp, nil
		}
		resp.Body.Close()
		if resp.StatusCode != http.StatusUnauthorized || c.username == "" || attempt != 0 {
			return nil, fmt.Errorf("remote Comigo %s %s failed: %s", method, apiPath, resp.Status)
		}
	}
}

// login 同一客户端并发遇到会话过期时，只由第一个请求刷新 Cookie。
func (c *Client) login(ctx context.Context, expired int) (int, error) {
	c.loginMu.Lock()
	defer c.loginMu.Unlock()
	if c.session != expired {
		return c.session, nil
	}
	form := url.Values{"username": {c.username}, "password": {c.password}}
	req, err := http.NewRequestWithContext(ctx, http.MethodPost, c.apiURL("/api/login", nil), strings.NewReader(form.Encode()))
	if err != nil {
		return 0, err
	}
	req.Header.Set("Content-Type", "application/x-www-form-urlencoded")
	resp, err := c.doHTTP(req, http.MethodPost, "/api/login")
	if err != nil {
		return 0, err
	}
	defer resp.Body.Close()
	if resp.StatusCode < 200 || resp.StatusCode >= 300 {
		return 0, fmt.Errorf("remote Comigo login failed: %s", resp.Status)
	}
	c.session++
	return c.session, nil
}

func (c *Client) doHTTP(req *http.Request, method string, apiPath string) (*http.Response, error) {
	stopLog := c.startWaitLog(method, apiPath, time.Now())
	defer stopLog()
	return c.http.Do(req)
}

// startWaitLog 每 2 秒输出一次远端等待状态，stop 函数可重复调用。
func (c *Client) startWaitLog(method string, apiPath string, start time.Time) func() {
	done := make(chan struct{})
	go func() {
		ticker := time.NewTicker(2 * time.Second)
		defer ticker.Stop()
		for {
			select {
			case <-ticker.C:
				logger.Infof(locale.GetString("log_remote_comigo_waiting"), method, apiPath, c.baseURL.String(), time.Since(start).Round(time.Second), c.http.Timeout)
			case <-done:
				return
			}
		}
	}()
	var stopped bool
	return func() {
		if stopped {
			return
		}
		stopped = true
		close(done)
	}
}

func (c *Client) apiURL(apiPath string, query url.Values) string {
	u := *c.baseURL
	u.Path = path.Join(c.baseURL.Path, apiPath)
	if strings.HasSuffix(apiPath, "/") && !strings.HasSuffix(u.Path, "/") {
		u.Path += "/"
	}
	u.RawQuery = query.Encode()
	return u.String()
}

// LocalizeBook 将远端内容转换为本机资源地址，保留已分配的 ID 和子书引用。
func LocalizeBook(storeURL string, remoteBook, indexedBook *model.Book) *model.Book {
	localBook := *remoteBook
	localBook.BookID = indexedBook.BookID
	localBook.StoreUrl = storeURL
	localBook.RemoteURL = storeURL
	localBook.RemoteBookID = indexedBook.RemoteBookID
	localBook.RemoteStoreKey = indexedBook.RemoteStoreKey
	localBook.RemoteShelfKey = indexedBook.RemoteShelfKey
	localBook.RemoteShelfName = indexedBook.RemoteShelfName
	localBook.CreatedByVersion = config.GetVersion()
	localBook.IsRemote = true
	localBook.BookMarks = nil
	localBook.ChildBooksID = append([]string(nil), indexedBook.ChildBooksID...)
	localBook.ChildBooksNum = len(localBook.ChildBooksID)
	localBook.Cover.Url = LocalCoverURL(localBook.BookID, localBook.RemoteStoreKey, remoteBook.Cover.Url)
	localBook.PageInfos = make(model.PageInfos, len(remoteBook.PageInfos))
	for i := range remoteBook.PageInfos {
		localBook.PageInfos[i] = remoteBook.PageInfos[i]
		localBook.PageInfos[i].Url = LocalFileURL(localBook.BookID, localBook.RemoteStoreKey, remoteBook.PageInfos[i])
	}
	return &localBook
}

// IndexedBook 仅接受由本次 remote_store 选中的书库，避免把另一书库的 ID 发给远端。
func IndexedBook(storeURL, id string) (*model.Book, error) {
	b, err := model.IStore.GetBook(id)
	if err != nil {
		return nil, err
	}
	if b.Deleted || b.StoreUrl != storeURL {
		return nil, fmt.Errorf("remote book not found: %s", id)
	}
	return b, nil
}

// ResolveBook 根据本机 BookID 和 remote_store 参数实时获取远端书籍详情。
func ResolveBook(storeURLs []string, remoteStoreKey string, localBookID string, sortBy string, timeoutSeconds int) (*model.Book, bool, error) {
	if remoteStoreKey == "" {
		return nil, false, nil
	}
	storeURL, err := MatchStoreByKey(storeURLs, remoteStoreKey)
	if err != nil {
		return nil, true, err
	}
	localBook, err := IndexedBook(storeURL, localBookID)
	if err != nil {
		return nil, true, err
	}
	if localBook.RemoteBookID == "" {
		return nil, true, fmt.Errorf("book is not a remote Comigo book: %s", localBookID)
	}
	client, err := NewClient(storeURL, timeoutSeconds)
	if err != nil {
		return nil, true, err
	}
	remoteBook, err := client.GetBook(localBook.RemoteBookID, sortBy)
	if err != nil {
		return nil, true, err
	}
	refreshedBook := LocalizeBook(storeURL, remoteBook, localBook)
	return refreshedBook, true, nil
}

// LocalCoverURL 生成本机封面代理 URL。
func LocalCoverURL(localBookID string, remoteStoreKey string, _ string) string {
	query := url.Values{}
	query.Set("id", localBookID)
	if remoteStoreKey != "" {
		query.Set(RemoteStoreQuery, remoteStoreKey)
	}
	return "/api/get-cover?" + query.Encode()
}

// LocalFileURL 生成本机图片代理 URL。
func LocalFileURL(localBookID string, remoteStoreKey string, page model.PageInfo) string {
	query := url.Values{}
	if page.Url != "" {
		if parsedURL, err := url.Parse(page.Url); err == nil {
			query = parsedURL.Query()
		}
	}
	query.Set("id", localBookID)
	if query.Get("filename") == "" && page.Name != "" {
		query.Set("filename", page.Name)
	}
	if remoteStoreKey != "" {
		query.Set(RemoteStoreQuery, remoteStoreKey)
	}
	return "/api/get-file?" + query.Encode()
}
