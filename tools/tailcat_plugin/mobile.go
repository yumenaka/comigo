//go:build android || ios || js

package tailcat_plugin

import (
	"github.com/labstack/echo/v4"
	"net/http"
)

// 移动端和 WASM 不引入 Tailcat 网络栈。
const Available = false

// Apply 在移动端不启动隧道。
func Apply(http.Handler) {}

// Register 在移动端不注册管理接口。
func Register(*echo.Group) {}
