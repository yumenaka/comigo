# comigo-omarchy

独立 Git 仓库，插件 ID `yumenaka.comigo`；父仓库忽略此目录。每次修改插件后，必须在同一任务内完成相关验证、重新部署到本机并重启 Omarchy Shell，让用户能直接查看效果，无需再次请求部署许可。提交、推送仍仅在用户明确要求时执行。

## 实现与边界

- `Panel.qml` 管理概览、状态、服务、设置四页；统一服务地址，不要求插件所在机器安装 `comi`。服务未连接时打开面板默认进入设置页，打开期间断线保留当前页面。设置页连接按钮在已连接时显示“断开”，主动断开停止插件请求并取消在途响应，按钮忙碌时仍可用，点击“连接”保存地址、取消旧请求并立即重新连接；不停止 Comigo 服务。
- `Service.qml` 使用 Quickshell `Process` 直接调用系统 curl 访问 REST，不增加 Shell 包装脚本；不运行 Comigo CLI、systemd 或防火墙工具。curl 必须以 `-q` 忽略个人配置、不跟随重定向，仅允许 HTTP(S)，请求超时 15 秒、响应上限 1 MiB；URL、密码、令牌经标准输入传入，不写入命令行或临时文件。不提供二进制安装、更新检查、进程启停或离线日志功能。
- 服务页提供 GitHub 项目和 comigo.xyz 官网链接，后者标注“中国大陆推荐”。最低版本 v1.3.10，同时要求公开 `/api/info` 接口。
- 阅读入口默认使用配置的完整 HTTP(S) 地址，保留 BasePath。启用局域网共享时，把原主机和 REST 返回的 IP 一起去重轮换。单个 IP 也要能切换并返回原地址，阅读链接与二维码同步，断线或认证失效后清空旧码。
- 二维码通过同一受限 curl 客户端请求 `base64=true`，验证 PNG data URL 后交给 QML Image，不允许 Image 直接请求 HTTP(S)。浏览器、剪贴板及 JSON 使用 QML/Quickshell。仅非敏感诊断信息通过宿主 IPC 暴露。
- 关键代码写中文注释，用户文本同步 `I18n.js` 中英日翻译。三语 README 与内置手册保持当前行为。

## 接口、权限与状态

- `/api/info` 与 `/healthz` 无需认证；公开接口不包含书库、地址列表或凭据。私有 REST 继续遵守认证。
- `/api/server` 返回状态、地址、流量、`externalAccess` 和 `listenAddress`；完整状态每 30 秒及手动刷新，打开面板时每 2 秒仅刷新流量；配置在进入设置／服务页、完整状态刷新及操作完成后查询。流量请求失败立即触发完整连接检查。后台查询不禁用控件，未变化的快照复用对象。
- `/api/configs/status` 的 `current` 只读展示实际配置路径、位置、运行类型、格式和存在状态；文件修改进入网页。仅当已保存的连接地址主机为 `127.0.0.1` 或 `localhost` 时在服务页顶部显示局域网共享卡片，服务方法同步拒绝其他地址，避免远程关闭后无法恢复；不依据阅读 IP 或未保存的地址草稿判断。局域网共享通过 `PATCH /api/configs` 设置 `DisableLAN`，更新后等待重连。
- JSON `POST /api/login` 只签发 Bearer 令牌；网页表单登录使用 HttpOnly Cookie。设置页不显示登录按钮与登录标题；打开插件或保存连接地址后需要认证时自动弹出账号密码模态框，每次打开或保存只提示一次，取消后不因后台轮询重复弹出；已登录时保留退出登录。账号密码在面板内模态框输入；成功关闭，失败在框内提示。取消、Esc、外部点击、关闭面板和切换地址均关闭并清空凭据，提交后立即清空密码。弹窗关闭后焦点回到面板，数字快捷键不能写入地址栏；令牌仅存内存并按地址隔离。切换或退出使在途旧响应失效并清空私有状态。
- 设置存入 Omarchy 宿主的插件条目 `comigo: {serverURL, language}`，遍历宿主提供的全部布局区域，通过 `shell.updateEntryInline` 合并更新；不直接读写配置文件。以宿主更新返回值判断是否接受保存，并立即更新本地设置，避免异步配置快照造成误报；未编辑字段随宿主变化同步，保留未保存草稿。设置页顶部展示当前连接状态、对应提示和完整连接地址，服务可达时提供打开浏览器按钮。
- 插件尚未首次发布，不实现旧版设置文件的保留、读取或兼容迁移，仅使用 Omarchy 宿主设置。
- 只读模式下，服务端统一拒绝全部设置写入与自启变更，网页控件禁用；CLI 服务管理不受网页只读限制。

## Comigo 服务管理

- Go 使用 `kardianos/service` v1.3.0 管理 Linux systemd 用户服务；开机启动默认 false，状态来自 OS，没有 TOML 自启项。其他平台明确报告不支持，阅读不受影响。
- Comigo 网页设置的“服务控制”区域提供开机启动开关，沿用同页布尔设置样式；网页及 `comi service status|autostart true|false` 共用服务逻辑。仅注册／撤销后续启动，不额外启动或停止当前阅读进程；不启用 linger、不安装 root 系统服务。
- CLI、桌面、托盘分别使用 `comigo-config`、`comigo-desktop`、`comigo-tray` 单元；桌面与托盘随图形会话启动。单元使用当前可执行文件与持久配置的明确路径，参数正确引用并禁止 systemd 环境变量展开。
- `--no-default-library` 禁止隐式书库回退，保留显式参数和配置书库。仅终端无目录、无明确配置的普通 CLI 启动可自动回退。管理子命令先于扫描与界面启动执行，完成后退出；生成的服务参数包含该 flag。

## 验证与部署

传输层验收须覆盖 301/302/303/307/308 跨端口重定向：目标不得收到请求或凭据；同时验证个人 curlrc 不影响策略、认证与登录请求体不进入进程参数、超时与响应上限、地址切换和退出后的旧响应失效。

插件仓库不附安装或测试脚本。长期 Go 功能测试保留在父仓库；临时 QML、HTTP、浏览器或安装验收脚本只放系统临时目录，不加入任一仓库。

```bash
omarchy plugin validate comigo-omarchy
# 在临时导入目录中把 qs 指向宿主 shell，使用 Qt 6 工具，避免误用同名 Qt 5 命令。
imports=$(mktemp -d)
ln -s "$OMARCHY_PATH/shell" "$imports/qs"
/usr/lib/qt6/bin/qmllint -I "$imports" -I /usr/lib/qt6/qml comigo-omarchy/*.qml
unlink "$imports/qs" && rmdir "$imports"
go test ./cmd ./routers/... ./templ/pages/settings ./tools/autostart
go test -tags wails ./tools/wails_systray
```

修改 templ 后生成模板，修改前端或 locale 后构建资源。运行联调使用临时配置、书库及端口，结束时清理测试进程和测试服务。验证真实密码登录、错误密码、令牌隔离、只读 API 无副作用、公开元数据、CLI／桌面／托盘运行及自启。

安装与本机服务变更使用 Omarchy 和系统档案技能。安装到用户插件目录时保留独立检出的 `.git`，只同步插件拥有的文件并删除已废弃的运行脚本；运行 `omarchy restart shell`，检查文件一致性、启用状态和真实面板。不得提交凭据、私人配置、截图或临时计划。

## Omarchy 开发基线与发布规则

插件始终以开发当时 Omarchy 官方最新开发分支（当前为 `quattro`）的规范为基线；每轮开发先在线核对最新提交、Shell reference 与插件开发／发布指南，并同步所需接口变更，不以本机安装版本或旧资料替代最新开发规范。插件版本号与 Comigo 版本保持一致（manifest 不带 v 前缀），不单独递增；兼容性跟随最新 Omarchy 开发版，不添加旧接口兼容层。当前实测基线为 Omarchy 4.6.2、Qt 6.12.1 和内置状态栏。插件 REST 的 v1.3.10 门槛独立于索引与远程书库的 v1.4.0 门槛。

QML 通过 `import qs.Commons as Commons` 与 `Commons.Color` 引用宿主调色板，避免 Qt 6.12 类型冲突。发布前再次检查 https://plugins.omarchy.org/publish.html 与[官方 Shell reference](https://github.com/omacom/omarchy/blob/quattro/docs/omarchy-shell.md)。仓库根目录保留 manifest、三语 README、LICENSE 与第三方许可说明。提交插件市场前另备符合市场要求的根目录预览资源，不使用实测截图。服务型插件依赖内置受信任状态栏；第三方替代状态栏可能不提供 serviceFor，这属于宿主能力边界，不绕过宿主获取其他插件或认证服务。
