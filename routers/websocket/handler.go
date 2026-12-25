package websocket

import (
	"errors"
	"net"
	"net/http"
	"net/url"
	"strings"
	"sync"
	"time"

	"github.com/google/uuid"
	"github.com/gorilla/websocket"
	"github.com/labstack/echo/v4"
	"github.com/yumenaka/comigo/assets"
	"github.com/yumenaka/comigo/assets/locale"
	"github.com/yumenaka/comigo/config"
	"github.com/yumenaka/comigo/tools/logger"
)

const maxWebSocketMessageSize = 1 << 20

func init() {
	// Start listening for incoming chat messages
	go handleMessages()
}

// Message 定义 WebSocket 同步消息结构。
// 认证边界在 /api/ws 路由连接层处理，单条消息不携带占位 token 字段。
type Message struct {
	Type       string `json:"type"`
	StatusCode int    `json:"status_code"` // 参考http状态码： https://zh.wikipedia.org/zh-hans/HTTP%E7%8A%B6%E6%80%81%E7%A0%81
	TabID      string `json:"tab_id"`      // 前端页面的 Tab ID
	Detail     string `json:"detail"`
	DataString string `json:"data_string"`         // 附加的json字符串数据，服务器根据情况解析
	PageType   string `json:"page_type,omitempty"` // 当前页面类型：flip / scroll / shelf
	BookID     string `json:"book_id,omitempty"`   // 当前书籍 ID（可选）
}

type MessageWithClientID struct {
	Msg      Message
	ClientID string
	Client   *websocket.Conn
}

// 创建一个 upGrader 的实例。这只是一个对象，它具备一些方法，这些方法可以获取一个普通 HTTP 链接然后将其升级成一个 WebSocket
var upGrader = websocket.Upgrader{
	// ReadBufferSize:  4096,//读缓存区大小 单位是 bytes，依需求設定（设为 0，则不限制大小）
	// WriteBufferSize: 1024,// 写缓存区大小 同上
	// use default options
	// 检测请求来源 //检查是否跨域
	CheckOrigin: func(r *http.Request) bool {
		// 验证路径
		if config.StripBasePath(r.URL.Path) != "/api/ws" {
			logger.Info(locale.GetString("log_path_error") + "\n")
			return false
		}
		return websocketOriginAllowed(r)
	},
}

// websocketOriginAllowed 允许原生客户端、同源页面、反向代理和 Wails 内部页面。
func websocketOriginAllowed(r *http.Request) bool {
	origin := r.Header.Get("Origin")
	if origin == "" {
		return true
	}
	parsed, err := url.Parse(origin)
	if err != nil {
		return false
	}
	if parsed.Scheme == "wails" {
		return true
	}
	// Windows/Android 的 Wails3 使用虚拟 HTTP(S) 主机；仅桌面壳构建允许这些精确来源。
	if assets.IsWailsBuild() && (origin == "http://wails.localhost" || origin == "https://wails.localhost") {
		return true
	}
	if parsed.Host == "" {
		return false
	}
	if strings.EqualFold(parsed.Host, r.Host) {
		return true
	}
	// 代理可能把 Host 改成上游地址；浏览器不能自行设置该请求头。
	forwardedHost, _, _ := strings.Cut(r.Header.Get("X-Forwarded-Host"), ",")
	return strings.EqualFold(parsed.Host, strings.TrimSpace(forwardedHost))
}

// map 映射，其键对应是一个指向 WebSocket 的指针，
// 其值是一个int值。我们实际上并不需要这个值，但使用的映射数据结构需要有一个映射值，这样做更容易添加和删除单项。
var (
	clients   = make(map[*websocket.Conn]string) // connected clients
	clientsMu sync.RWMutex
)

// 用于由客户端发送消息的队列，扮演通道的角色。后面定义了一个 goroutine 来从这个通道读取新消息，然后将它们发送给其它连接到服务器的客户端。
var broadcast = make(chan MessageWithClientID) // broadcast channel

// WsHandler
// 路由是 "/ws",即 ws://127.0.0.1:1234/api/ws
func WsHandler(c echo.Context) error {
	// Upgrade 函数将 http get请求升级到 WebSocket 协议。
	//   responseHeader包含在对客户端升级请求的响应中。
	// // 使用responseHeader指定cookie（Set-Cookie）和应用程序协商的子协议（Sec-WebSocket-Protocol）。
	// // 如果升级失败，则升级将使用HTTP错误响应回复客户端
	// // 返回一个 Conn 指针(wsConn)，拿到他后，可使用 Conn 读写数据与客户端通信。
	wsConn, err := upGrader.Upgrade(c.Response(), c.Request(), nil)
	if err != nil {
		logger.Infof("Error during connection upgradation: %v", err) // 连接升级出错
		return err
	}
	wsConn.SetReadLimit(maxWebSocketMessageSize)
	// 把新的客户端添加到全局的 "clients" 映射表中进行注册
	clientID := uuid.New().String()
	clientsMu.Lock()
	clients[wsConn] = clientID
	clientsMu.Unlock()

	// 比 defer wsConn.Close() 更好?
	// 通知 Go 在函数返回的时候关闭 WebSocket。
	defer closeAndRemoveClient(wsConn)

	// 无限循环，等待要写入 WebSocket 的新消息，将其从 JSON 反序列化为 Detail 对象然后送入广播频道。
	for {
		// //读取ws中的数据,反序列为json（序列化：将对象转化成字节序列的过程。 反序列化：就是讲字节序列转化成对象的过程。）
		var msg Message // Read in a new message as JSON and map it to a Detail object
		err = wsConn.ReadJSON(&msg)
		if err != nil {
			if shouldLogWebSocketReadError(err) {
				logger.Infof(locale.GetString("websocket_error")+"%v", err)
			}
			// 如果从 socket 中读取数据有误，我们假设客户端已经因为某种原因断开。我们记录错误并从全局的 "clients" 映射表里删除该客户端，这样一来，我们不会继续尝试与其通信。
			break
		} else {
			if isWsDebug() {
				logger.Infof(locale.GetString("log_websocket_server_received"), msg)
			}
			msgWithClientID := MessageWithClientID{Msg: msg, ClientID: clientID, Client: wsConn}
			// Send the newly received message to the broadcast channel
			broadcast <- msgWithClientID
		}
	}
	return nil
}

func shouldLogWebSocketReadError(err error) bool {
	return err != nil && !errors.Is(err, net.ErrClosed) &&
		!websocket.IsCloseError(err, websocket.CloseNormalClosure, websocket.CloseGoingAway)
}

// 一个简单循环，从"broadcast"中连续读取数据，再按消息类型决定回复发送方或广播给其他客户端。
func handleMessages() {
	for {
		msgWithClientID := <-broadcast // 广播频道

		switch msgWithClientID.Msg.Type {
		case "ping", "ping!", "乒":
			writeMessageToClient(msgWithClientID.Client, handPingMessage(msgWithClientID.Msg), "ping")
		case "heartbeat":
			writeMessageToClient(msgWithClientID.Client, handHeartbeatMessage(msgWithClientID.Msg), "heartbeat")
		case "flip_mode_sync_page":
			msg, ok := handSyncPageMessageToFlipMode(msgWithClientID.Msg, msgWithClientID.ClientID)
			if ok {
				broadcastMessage(msg, msgWithClientID.ClientID)
			}
		case "scroll_mode_sync_page":
			msg, ok := handSyncPageMessageToScrollMode(msgWithClientID.Msg, msgWithClientID.ClientID)
			if ok {
				broadcastMessage(msg, msgWithClientID.ClientID)
			}
		default:
			// 未识别消息不做广播，避免把客户端私有数据扩散给其它连接。
		}
	}
}

type clientSnapshot struct {
	conn *websocket.Conn
	id   string
}

func snapshotClients() []clientSnapshot {
	clientsMu.RLock()
	defer clientsMu.RUnlock()

	result := make([]clientSnapshot, 0, len(clients))
	for client, id := range clients {
		result = append(result, clientSnapshot{conn: client, id: id})
	}
	return result
}

// CloseAll 主动断开所有 WebSocket 客户端，避免服务器优雅关闭时被长连接拖到超时。
func CloseAll() {
	for _, client := range snapshotClients() {
		closeAndRemoveClient(client.conn)
	}
}

// broadcastMessage 向除发送方外的所有客户端发送消息；写失败时统一关闭并移除连接。
func broadcastMessage(msg Message, skipClientID string) {
	for _, client := range snapshotClients() {
		if client.id == skipClientID {
			continue
		}
		writeMessageToClient(client.conn, msg, "broadcast")
	}
}

// writeMessageToClient 为单次写入设置上限，避免停读设备阻塞整个广播循环。
func writeMessageToClient(client *websocket.Conn, msg Message, context string) {
	if client == nil {
		return
	}
	err := client.SetWriteDeadline(time.Now().Add(time.Second))
	if err == nil {
		err = client.WriteJSON(msg)
	}
	if err != nil {
		logger.Infof("%s websocket write error: %v", context, err)
		closeAndRemoveClient(client)
	}
}

func closeAndRemoveClient(client *websocket.Conn) {
	clientsMu.Lock()
	if _, ok := clients[client]; !ok {
		clientsMu.Unlock()
		return
	}
	delete(clients, client)
	clientsMu.Unlock()
	if err := client.Close(); err != nil {
		logger.Infof("%s", err)
	}
}
