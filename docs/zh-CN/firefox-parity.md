# Firefox 一致性

WebBrain 从同一份共享的智能体代码库构建两个版本：Chromium 版
（`src/chrome/`，Manifest V3）和 Firefox 版（`src/firefox/`，Manifest V2）。
就智能体本身而言——循环、工具、站点适配器、提供方、Ask/Act/Dev 路由、
Plan before Act、循环检测、上下文管理以及无障碍树子系统——两者在架构上完全
一致。所有差异都在浏览器传输层，因为 Firefox 无法访问 Chrome DevTools
Protocol（CDP）。

## Firefox 上相同的部分

- 相同的无障碍树构建器，以及在同一 `ref_id` 注册表上的四个 AX 工具
  （`get_accessibility_tree`、`click_ax`、`type_ax`、`set_field`）（在 v3.6.x
  达到功能一致性）。
- 智能体循环、Compact 层的工具集、LLM 提供方、站点适配器、视觉检测、循环
  检测、自动截图循环、计划任务、追踪记录器以及系统提示。
- 视口截图，包括对非活动运行标签页的截图，通过 `browser.tabs.captureTab()`。

## 通过 BiDi 伴生程序获得可信输入

标准 Firefox 输入使用合成事件（`isTrusted=false`），因此一些坚持要求可信输入的
React/Vue 处理器可能不会触发。可选且实验性的
**[Firefox BiDi 伴生程序](../../firefox-companion/README.md)** 弥补了这一差距：
它通过 WebDriver BiDi 增加可信的点击、悬停、文本输入、受支持的按键、文件输入
附加以及原生 JavaScript 对话框处理。它需要一个本地小助手和 Firefox 远程自动化，
并且它是 Firefox 专用的传输方式——而非 CDP 适配器——因此其他工具保留其现有实现。

## 其余差异

其中一些可由可选的 BiDi 伴生程序补齐（逐行注明）；其余确实是 Chromium 独有。

| 能力 | Chrome | Firefox |
|---|---|---|
| 输入事件 | CDP 可信（`isTrusted=true`） | 默认合成事件；通过 BiDi 伴生程序可信 |
| 截图 | CDP `Page.captureScreenshot`，含像素级与整页 | 默认 `tabs.captureTab()` 视口截图（对非活动标签页有效）；安装 BiDi 伴生程序后可通过 `/screenshot --full-page` 获取整页 PNG |
| Shadow DOM | 可穿透封闭根；`shadow_dom_query` | 仅开放根 |
| Offscreen 文档 | 有（fetch 代理、记录器、本地 WebGPU） | 无 |
| 本地主机 CORS | Offscreen fetch 代理回退 | 服务器必须发送宽松的 CORS 头 |
| 免端点 WebGPU 模型 | 有 | 无 |
| 标签/屏幕录制、CDP 上传、可逆 Dev 补丁、控制台/网络诊断 | 有 | 尚不可用 |
| 重复提交防护 | 有 | 有——`guardRecentSubmitClick` 在两个版本中都运行 |

## PDF 处理（有意的平台差异）

Firefox 没有等同于 Chrome 全局 MIME-handler 路由的机制，因此默认保留其原生 PDF
查看器，并提供一个显式的 WebBrain PDF 查看器右键菜单项。仅 Chrome 有的自动
PDF 查看器设置不适用于 Firefox。Firefox 的路由基于 URL/GET，无法重放任意 POST
导航，因此除非有稳定的 PDF URL，这些文档仍留在原生查看器中。

## 单页应用

在 Firefox 上，某些单页应用在客户端导航后可能不会触发内容脚本重新注入。

## 另见

- [架构——Chrome 与 Firefox 的关键差异](architecture.md#chrome-vs-firefox-key-differences)
- [Firefox 伴生程序](../../firefox-companion/README.md)
