package login_page

import (
	"bytes"
	"context"
	"strings"
	"testing"

	"github.com/yumenaka/comigo/config"
)

// 登录错误来自查询参数和网络响应，必须始终作为文字而不是 HTML 展示。
func TestLoginErrorsRenderAsText(t *testing.T) {
	var output bytes.Buffer
	if err := LoginMainArea().Render(context.Background(), &output); err != nil {
		t.Fatal(err)
	}
	html := output.String()
	// Alpine 加载前也不能展示空的红色提示框。
	if !strings.Contains(html, `x-cloak x-show="error"`) {
		t.Fatal("首屏未隐藏登录错误框")
	}
	if !strings.Contains(html, `x-text="error"`) || strings.Contains(html, `x-html=`) {
		t.Fatal("login errors must not use an HTML sink")
	}
}

// 首屏标题包含转义后的名称，设备名不能成为 HTML 或 Alpine 表达式。
func TestLoginDeviceTitle(t *testing.T) {
	old := config.CopyCfg()
	t.Cleanup(func() { config.ReplaceConfig(old) })
	cfg := old
	cfg.DeviceName = "  <Reader> & Mac  "
	config.ReplaceConfig(cfg)
	var output bytes.Buffer
	if err := LoginMainArea().Render(context.Background(), &output); err != nil {
		t.Fatal(err)
	}
	title, _, _ := strings.Cut(output.String(), "</h2>")
	if !strings.Contains(title, "Comigo") || !strings.Contains(title, "&lt;Reader&gt; &amp; Mac") || strings.Contains(title, "<Reader>") {
		t.Fatal("设备名未正确显示或转义")
	}
}
