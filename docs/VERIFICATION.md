# 验收记录（真实环境，持续更新）

## 2026-12-30 · v1.7.0 与 DSH 0.4.1-alpha.1

- Windows、Node.js 26.14.0。将插件包安装到独立 Web profile，核对中英文插件详情显示 `v1.7.0` 和 `0.4.1-alpha.1`。匿名访问诊断返回 401，登录后为 200。使用官方 DeepSeek 适配器连接本地模拟服务。
- 在 Auto 模式下关闭测试配置的安全调用跳过选项。一次回复提交两项只定义局部变量的 `run_code` 调用。审查模型连续两次没有给出有效判定，宿主只询问一次。核对两项参数预览、两侧提问、图片能力变更、手动转达、下一轮上下文和只读历史。两侧咨询都包含整批信息，未重放无效的审查回答。
- 点一次整批拒绝，两项均为 `AUTO_REVIEW_USER_REJECTED`。另一轮只点一次整批允许，两个程序分别完成。审查器直接放行第一项、拒绝第二项时，两项依次为 `AUTO_REVIEW_STOPPED`、`AUTO_REVIEW_DENIED`，没有人工审批卡或咨询入口。
- 在 0.4.0-rc.2 的独立 profile 将 v1.6.2 升级到 v1.7.0，安装前后 `cordis.patch.yml` 的 SHA-256 相同。旧版单项审批、图片、双通道问答、拒绝和分支会话隔离检查通过。
- 16 份固定 DSH 源码回放通过。浏览器测试覆盖整批清单、纯文本参数、核对失败时的决策限制和旧版审批。Go 面板用官方 SDK 验证长参数分页、Unicode 边界及 32 KiB 数据限制。
- 范围限于接口兼容性。没有调用付费模型、评价模型判断质量或使用手机真机。

## 2026-12-29 · v1.6.2 与 DSH 0.4.0-rc.2

- Windows、Node.js 26.14.0。在 DSH Web 0.4.0-rc.2、rc.1、alpha.1 至 alpha.3 和 0.3.0-rc.5 的独立配置中安装同一个插件包。用 rc.1 安装 v1.6.1 后升级到 v1.6.2，在 rc.1 和 rc.2 核对 `cordis.patch.yml` 未变。检查 rc.2 中英文插件详情。
- rc.2 中匿名访问诊断接口返回 401，登录后返回 200。官方 DeepSeek 适配器连接本地模拟服务，执行侧收到图片，独立审查模型收到文字。刷新模型目录后图片能力同步更新。拒绝 `write` 后只有一次拒绝事件，未创建目标文件，下一轮请求包含两侧咨询内容。关闭面板后在同一回合末尾检查分支按钮可用、咨询记录可打开且只读。
- rc.2 的进程内 fork 继承父会话历史，子代理工具请求未附说明时，面板和追问没有复用父会话说明。另用 HTTP 和模型接口模拟图片检查中切换模型、切换服务商、刷新目录后切回原模型，以及同时结束审批。模型只返回工具调用时，重试保留原服务商、模型、思考强度和消息前缀。
- 从 0.2.2-rc.2 到 0.4.0-rc.2 回放 15 个版本的审查消息与策略。Chromium 加载 9 个版本的官方审批卡，模拟 Windows 侧栏折叠、展开和菜单位移，核对拖动后的入口位置。另测 Go 原生面板、移动视口、键盘、断线恢复及草稿。未使用真实模型服务、Windows 桌面客户端或 Android 真机。
- 在 0.3.0-rc.5 和 0.4.0-rc.2 用浏览器时钟复现打开面板后立即输入时焦点被移走的问题。修复后，输入框保留焦点，回车换行且不发请求。重新打开面板且没有操作时，焦点仍按预期落在面板上。
- 一笔写入审批分别咨询执行侧和审查侧后，回合末尾的入口显示一笔记录。记录内汇总为“2 条问答”，两侧各有一条回答。中英文计数文案均有回归测试。

## 2026-12-27 · v1.6.1 与 DSH 0.4.0-rc.1、alpha.3 和 alpha.2

- Windows、Node.js 26.14.0。分别在 DSH Web 0.4.0-rc.1、0.4.0-alpha.1 至 alpha.3 和 0.3.0-rc.5 的独立配置中安装打包插件。另在装有 v1.6.0 的 Web 配置中升级到 v1.6.1，核对 `cordis.patch.yml` 的内容未变。检查 rc.1 中英文插件详情和版本声明。
- 匿名访问诊断接口返回 401，登录后返回 200。通过官方 DeepSeek 适配器连接本地模拟服务，验证执行侧带图提问、图片能力刷新、审查侧追问、转达、拒绝与下一轮上下文。0.4 的自动审查使用单独的纯文本模型，只有执行侧收到图片。每次审批只收到一次拒绝事件。
- 在 rc.1 的父会话首轮完成一个步骤后、该轮结束前，调用 `ctx.subagents.startActivation` 启动进程内 fork。子代理只请求工具调用，未附说明。核对其模型请求保留了父会话历史，`/context` 中的执行说明为空，追加的追问正文没有重复引用父会话说明。
- 用宿主事件与 HTTP 接口复现原生或 PTC 调用在后续步骤复用编号的情况。检查面板返回的说明和追问正文，核对执行侧主请求前缀不变。另检查同等思考强度的压缩请求不会被当作主请求。
- 从 0.2.2-rc.2 到 0.4.0-rc.1 选取 14 个版本回放审查消息与策略。Chromium 加载 0.3.0-rc.2 至 rc.5、0.4.0-alpha.1 至 alpha.3 和 rc.1 的官方审批卡，检查桌面定位、移动键盘、返回、断线重连和决定归属。
- 用 Go v1.0.15 和 v2.3.3 的 SDK、原生桥接与返回脚本测试入口、两端独立选择、实时回答和数据大小限制。浏览器按 Go 的加载顺序，先提供侧栏通道，再等咨询入口显示后加载返回脚本，检查两种情况下都没有启用桌面定位。两台设备由测试客户端模拟。未验证真实模型的回答质量，未复测独立 Electron 或手机真机。

## 2026-12-25 · v1.6.0 与 DSH 0.3.0-rc.5、0.4.0-alpha.1

- Windows、Node.js 26.14.0。分别在独立的 Web profile 安装打包插件，核对两个版本的中英文插件详情。匿名访问诊断接口返回 401，登录后返回 200。调试接口保持关闭。
- 用两个版本实际安装的 Cordis 运行 `node tests/approval-order.mjs <依赖目录>`。先注册不再向后传递的审批应答者，不提供可用于重建的审计日志。修改前，alpha.1 首次读取时没有待审批记录。修改后，两个版本都能直接读取原命令，拒绝后记录同步结束。
- 两版均通过官方 DeepSeek 适配器连接本地模拟服务。测试执行侧带图提问、图片能力刷新、审查侧追问、转达、拒绝与下一轮上下文。每次只收到一个拒绝事件。另在 alpha.1 上把自动审查指定为另一服务商的纯文本模型，确认原审查和追问都发给该模型，图片只进入执行侧。回归 0.3.0-rc.4 和 0.2.2-rc.5 的审批与咨询流程。
- 从 0.2.2-rc.2 到 0.4.0-alpha.1 选取 11 个版本回放原生和 PTC 嵌套调用，逐项比较消息与策略。Chromium 加载 0.3.0-rc.2 至 rc.5 及 0.4.0-alpha.1 的官方审批卡，检查桌面定位、移动键盘、重连、重新评估前的模型提示和决定归属。Go 面板使用宿主协议验证。
- 模型回答为本地模拟，未验证真实模型的回答质量。PowerShell 用例只传递参数，不执行命令。未复测 Electron 或 Android 真机。

## 2026-12-19 · v1.5.2 与 DSH 0.3.0-rc.3、0.3.0-rc.4

- Windows、Node.js 26.14.0。为两个版本各建独立的 `DSH_HOME`，用对应的官方 CLI 将 `npm pack` 生成的插件包安装到 Web profile。未登录读取诊断接口返回 401，登录后返回 200，调试接口保持关闭。
- 在 Chromium 中触发只读工具审批。用官方 DeepSeek 适配器向本机模拟服务发送请求，执行侧先带图提问，服务商刷新模型能力后两侧均切换为纯文本。向审查侧追问并转达后，原卡仍处于待审批状态。拒绝只产生一次决定，下一轮主请求含两侧回答。
- 两版官方审批卡均通过桌面定位、决定归属、手机 Web 横竖屏和断线重连检查。HTTP 回归验证 Bash 省略命令说明时的参数预览、审查匹配与追问。另用应用访问、系统输入两类问答事件验证旧审批决定不会传给电脑操作授权卡。
- 回放[兼容性说明](COMPATIBILITY.md)第 1.5 和 1.6 节共九个版本的审查请求，原生与 PTC 嵌套工具均匹配，离线策略文本一致。
- 未调用外部模型，未执行实际电脑操作，未复测 Electron 或 Android 真机。Bash 用例在模拟宿主中验证，不执行系统命令。

## 2026-12-14 · v1.5.1 与 DSH 0.3.0-rc.2

- 在 Windows、Node.js 26.14.0 下使用独立 Web profile。宿主加载官方 `DeepSeekAdapter`，将 `deepseek-flash` 的 Messages 请求发送到本机模拟服务。没有使用 API 密钥或调用外部模型。
- 先装 npm 的 1.5.0，上传测试图片并向执行侧提问。在同一服务商和模型 ID 下，模拟目录把输入能力从图文改成纯文本，并发布 `llm/models-updated`。旧版 `/context` 仍返回两个通道都支持图片。升级到打包的 1.5.1 后重测，两个标志均更新为 `false`。本地服务确认第一条请求带图，后续审查侧请求只有文本。
- 验证双通道回答、主动转达和一次拒绝，随后主请求包含两侧预期内容。`0.2.2-rc.5` 上也用本地模拟模型回归了咨询与决策。两个版本的未登录读取返回 401，登录后返回 200。
- 官方审批卡通过 Chromium 桌面和手机 Web 测试。另用两类电脑操作问答事件检查卡片替换时的决定归属。未在真机上执行电脑操作，未复测 Electron、Android 或评估真实模型回答质量。

## 2026-12-13 · v1.5.0 与 DSH 0.3.0-rc.1

- 在 Windows、Node.js 26.14.0 下运行 `npm run check`、`npm test`。用[兼容性矩阵](COMPATIBILITY.md)中的六个 DSH 标签运行 `npm run test:upstream`，逐项对照原生工具和 PTC 调用的审查材料。
- 用 `npm pack --ignore-scripts` 打包，在两个新建的 `DSH_HOME` 中分别用官方 `@deepseek-ai/dsh@0.3.0-rc.1` 和 `@deepseek-ai/dsh@0.2.2-rc.5` 运行 `dsh plugin --profile web add <包路径>`，随后启动仅监听本机的 DSH Web。未登录访问返回 401，登录后可读取常用问题，排障接口默认关闭。
- 在 Edge 中用本地模型适配器产生待审批的只读调用。分别向执行 AI 和审查 AI 提问，转达审查回答后原卡仍待审批。手动拒绝只产生一次拒绝事件，下一次模型请求包含执行侧问答和转达的审查回答。两版 Web 均通过。没有调用外部模型或评估答案质量。
- Chromium 加载 DSH 0.3.0-rc.1 官方审批卡，核对桌面定位、面板决定、手机 Web 布局与断线恢复。Electron 和 Android 真机未在本轮复测。

## 2026-11-18 · 官方 Go 聊天加号与审批归属

- Node 20 与 24 运行宿主、Web 与原生单元回归，覆盖审批切换、重建、取消、恢复与附件状态。DSH rc.2 源码契约包含普通及嵌套工具快照的逐项对照。
- Go v1.0.15（`a987742`）和 v1.2.0（`c1a84e3`）的清单、视图、动作及真实桥接核心用于检验「＋ → 审批咨询」和两台设备的选择、分页隔离。同一提交使用 Chromium、模拟 DSH 宿主与官方返回键脚本检查移动 Web，包括未重绘时替换审批的点击竞态。
- 系统输入法、实际设备的返回手势、真实模型和不同网络下的行为仍需在手机上验收。[安装与验收步骤](DSH-GO.md)

## 2026-11-14：v1.3.1 候选与 Go 原生审批卡按钮

- Go App 基线：`970f081b0d9c89cdb350fd84086d995c6104ab80`，独立本地分支 `codex/approval-consult-native`，未提交、推送或发布。
- Windows x64 安装 Flutter **3.47.7**／Dart **3.13.5**，锁文件依赖不变。`flutter analyze --no-pub`、中英文 ARB 检查（7734 keys）、用户指南同步检查通过。
- 新增 **16 个真实 Flutter widget 用例**，使用插件 `tests/export-go-panel.mjs` 生成的完整面板 fixture：独立／工具内审批卡、同帧连点、准确的会话和内层调用、未加载／禁用／不就绪／旧版插件、320×640 与 844×390、1.5 倍字体及模拟键盘、首次返回收键盘再返回关面板、同主机断线保留草稿、结束变只读、切换主机不向新主机读取旧调用。
- 相关原生插件、审批生命周期与依赖方向回归共 **238 项通过**（含新增 16 项）。范围为 `test/plugins/native/` 排除 `native_slots_golden_test.dart`、`native_files_golden_test.dart`、`chat_plugins_sheet_test.dart`，以及 `approval_reason_locale_test.dart`、`approval_completion_owner_test.dart`、`chat_host_approval_test.dart`、`arch/import_direction_test.dart`。未运行整个 App 的全部测试或 Android 集成测试。
- 中文布局使用 Go CI 固定版本的 Noto CJK 字体。SQLite 原生测试库经官方 Release API 下载，SHA-256 与锁定 `sqlite3 3.9.1` 包内值一致；测试时临时指定同一二进制，测试后还原配置。使用 Flutter 测试引擎生成并查看了审批卡和原生面板截图。
- 插件在 Node **20.0.0** 和 **24.9.0** 下通过语法检查及 **126 项测试**，另有 215 个中英文 key 和 20 个 CSS class 校验。原生新增 5 项作用域／PTC／重建／重连测试，动态更新不改写输入默认值，评估结果可见，结束后不会改选后来记录。
- Go **v1.0.15** SDK 与上述 **main** 源码均通过 **4 项官方契约测试**；`plugin-kit check --load`、DSH rc.2 上游契约和真实 Chromium 手机 Web 回归通过。

未构建或安装 APK，没有 Android 真机、ADB 或有效模型 profile。输入法候选词、真正的系统返回、杀进程恢复和实际模型调用仍未验证。需要同时安装插件并构建带补丁的 Go App；只升级插件不会增加 Flutter 原生按钮。

## 2026-11-13：v1.3.0 候选，DSH Go 与手机端

本节为上一轮验证；较早的实机记录不代表本次 Android 实机验收。

- Node **20.0.0** 与 **24.9.0** 均通过语法检查和 `npm test`：121 项断言／测试（26 单元、15 安全、13 安全生命周期、21 兼容性、8 客户端生命周期、19 Go 原生、19 手机行为），另有 215 个中英文 key 和 20 个条件 CSS class 校验。
- DSH rc.2 固定提交 `ddac96760b6edf8fa0fe17cbdcf0b512f4c12b2c`：官方 native/PTC 审查构造重放、策略副本检查通过。
- Go **v1.0.15** 固定提交 `a9877420ab9aee121134faf01b6a92a39ce0b05b`：3 项官方源码契约测试通过，覆盖原生清单／能力降级／中英文视图／动作效果／数据预算、真实 Web 返回脚本和极端 Unicode 内容。
- 官方 `plugin-kit check --load`：清单与注册正常，4 个入口／语言视图无错误组件或占位。SDK 仅给出默认强调色在暗色背景下的自动对比度校正提示。
- Windows 上的真实 Edge（Chromium，headless）+ React 19.2，DSH 服务为测试夹具：393×852 竖屏模拟 330px 键盘、852×393 横屏模拟 200px 键盘，输入与发送均位于可用区域。已查看截图；真实 Go Back 脚本可关闭面板，Enter 换行，503 后恢复已有回答且保留草稿，没有重复 ask。
- 加入 CI 的固定 Go 源码检查与 Linux Chromium 浏览器任务。远端 CI 尚未运行。
- 新增覆盖：原生会话归属、并发设备选择隔离、快速启动任务、停止／结束边界、订阅清理、未确认发送的幂等重试、后台／离线暂停、前台完整快照恢复、旧轮询成功／失败隔离、GET 超时、安全区与双重键盘高度、缩放与 IME。

没有 Android 设备／ADB／Flutter 或有效的真实模型 profile。本轮未测原生 sheet 的实际软键盘、Android 系统返回、Android 杀进程后的表现、真实模型流与缓存、SSH 原生桥接和中转模式。手机安装步骤及真机验收动作见 [DSH Go](DSH-GO.md)。模型任务与咨询全文保存在宿主内存，断网恢复不等于进程重启后恢复。未向手机安装，未推送或发布 npm／GitHub Release。

> 目的：区分「代码看起来对」与「在真实 DSH 进程里跑通」。本文件只记录实际执行过的验证、
> 证据与未覆盖项；不编造评分。以日期最新的一轮为准。

## 环境

| 项 | 值 |
| --- | --- |
| DSH 实现 | 进程内安装版 `<dsh-install>`，`@deepseek-ai/dsh-*` 0.2.1-rc.2 |
| Profile | `web`（`<DSH_HOME>\profiles\web`） |
| Host | Windows 10 工作站，`pwsh` 工具 |
| 模型路由 | `opencode-go` / `deepseek-v4.1-flash`（支持 reasoning，deepseek 系缓存） |
| 审批策略 | 会话级 `ask`；Auto 权限预设下由 auto-review 审查 |
| 浏览器 | Playwright MCP（共享实例），GUI `http://127.0.0.1:3456` |

## 已完成的验证

### V1. 安装与激活

- 通过 GUI「插件 → 添加插件 → 安装第三方插件」以本地目录 `<plugin-dir>` 安装并点「立即启用」。
- 证据：`GET /dsh-approval-consult/diag` 返回 `ok:true`、`shim.generation>=1`、`shim.lastError:null`；
  `routes registered under /dsh-approval-consult`；client 侧注入 1 个
  `<style data-plugin="dsh-approval-consult">`，`shell.overlay` 出现 id `approval-consult-panel` 的 occupant。
- 结论：**通过**（浏览器端 HMR 在已打开页面上加载了新 client 模块，无需重启）。

### V2. 宿主捕获（真实请求）

- 真实主对话请求被捕获：`/debug/inspect` 显示 `main: { provider: "opencode-go", model: "deepseek-v4.1-flash",
  messageCount: 376+, toolCount: 111 }`；`/diag.llmSeen` 记录到同 session 的 `kind:"main"`。
- 真实 auto-review 审查请求被捕获（另一并发会话）：`kind:"review"`、`systemHead:"REVIEW_POLICY\nYou are the final authoriz"`、
  `messages:1`，并解析出 `PENDING_ACTION.action.name = "mcp__playwright-mcp__browser_evaluate"`、`risk:"low", decision:"allow"`。
- 真实审批 pending 被记录：`/diag.pendings` 出现 `{consultKey:"ac:5", toolName:"pwsh"}`，
  `pending.displayReason.zh` 与官方审批卡片文案一致；60s 超时后 `pending.error` 保存了 approval-timeout 的原始错误文本。
- 结论：**通过**。唯一未解释现象：部分会话（Team Lead 自身会话）的 auto-review 审查请求没有出现在监听路径上，
  因此实现了 advisory 兜底（见 V4），产品行为不受阻。

### V3. 执行 AI 侧调用（真实 LLM + 缓存）

- 走 `/debug/selftest?target=executor`（与 `/ask` 同一 `buildExecutorOptions`）：
  `promptChars: 1,227,017`，`usage: { inputTokens: 472, outputTokens: 1200, totalTokens: 635656, cacheReadTokens: 633984 }`，
  `elapsedMs: 17285` —— **缓存命中 633,984 / 635,656（99.7%）**。
- 发现的问题：该会话主请求 reasoning 开销大，`maxTokens:1200` 全被思考消耗，正文为空。
  已修复：侧调用预算按 `max(executorMaxTokens, 3000)` / `max(reviewerMaxTokens, 1800)` 兜底；
  若仍无正文，返回明确错误并建议重试。
- 另一次真实 `/ask`（workspace-write 测试会话，18 条消息/108 工具）：
  `usage: { inputTokens: 757, outputTokens: 266, cacheReadTokens: 32256 }`，回答准确描述“只会新建/覆盖
  `<user-home>\ac-e2e-approval3.txt`、失败时文件不会按预期写入”。
- 结论：**通过**（含缓存命中与失败语义）。

### V4. 审查 AI 侧调用（官方捕获 + advisory 兜底，真实 LLM）

- **官方捕获路径**：对某并发会话捕获到的真实审查（`browser_evaluate`，risk low/allow）走
  `/debug/selftest?target=reviewer`，回答准确引用审查材料（“本地开发页只读遍历 React fiber 树…不涉及外部或敏感数据”），
  `usage: { inputTokens: 226, outputTokens: 164, cacheReadTokens: 68608, totalTokens: 68998 }` → **缓存命中 99.4%**，
  `elapsedMs: 6482`。
- **advisory 路径**（非 auto-review 的真实 sandbox 提权审批）：
  1. `/context` 返回 `reviewer.available:true, advisory:true, needsClassification:true, historyCount:11, action.name:"pwsh"`；
  2. `POST /review` → `{risk:"medium", decision:"allow", decisionText:"{\"risk\":\"medium\",\"decision\":\"allow\"}"}`；
     对“用户明确要求写指定绝对路径”这一情形给出 medium/allow，与官方策略语义一致；
  3. 追问 `最坏会有什么后果？` → 回答指出“目标文件若已存在会被覆盖且不可恢复；danger-full-access 下沙箱隔离失效”，
     `usage: { inputTokens: 208, outputTokens: 311, cacheReadTokens: 4992 }`（缓存命中 90.6%）。
- 结论：**通过**。

### V5. 执行 AI 问答留存进会话（核心需求）

- 真实 pending 下通过 `/ask` 向执行 AI 提问，回答完成后宿主 `agent.inject()`：
  `/diag.stats.injections` 递增，`/context.threads.executor[0].injectedAt` 非空，客户端显示「已保存到会话」。
- 真实全链路（不借助 debug 注入）：新增一个 sandbox 提权审批 → `/ask` 提问 → 60s 超时后自动拒绝/继续，
  会话事件流出现（`/debug/events`，session 7d46030c…）：

  ```
  approval/asked
  agent/inbox/spliced
  approval/decided          （60s 超时，错误文本被 pending.error 保留）
  tool/result
  step/end
  agent/inbox/spliced       （注入进入 next-step inbox）
  step/start
  user/message:approval-consult    ← 真正的问答记录，正文含工具参数+问题+回答
  assistant/message                ← 模型下一 step 的回应
  ```

  模型在后续回应中明确写道：“按规则我不换别的方式绕过，而是对同一条命令申请一次更高权限重试”，
  并分别报告原目标失败/工作区备用文件成功——说明**问答进入了模型可见历史且没有当成新指令**。
- 说明：官方 Chat 的 `isVisibleChatNode` 会隐藏普通 context 行（仅显示含 tool-change 的 context），
  所以聊天流里不会出现额外一行；用户侧通过面板线程与新增的「审批咨询记录」历史入口回看。
- 结论：**通过**（“不能说你问了、AI 回答了、选择完就忘了”这一痛点已解决）。

### V6. UI 链路（桌面，真实审批）

- 真实 sandbox 提权审批出现时，`shell.overlay` 悬浮胶囊可见：`? 审批有疑问？ pwsh ×`；
  点击后 `data-approval-consult-panel` 渲染，包含：状态、工具名、执行 AI / 审查 AI / 双问 tab、
  上下文卡片（审查原因、7 条消息 · 108 个工具、工具参数折叠）、预设问题 chips、输入区、
  「拒绝 / 允许一次」决策条；倒计时 chip 显示「自动拒绝 59s」。
- 点击预设问题 → 面板内流式回答，回答准确描述 sandbox 拦截与替代路径；元信息行显示
  「缓存 29k · 输入 348 · 输出 400 · 已保存到会话」。
- client HMR 重置后重新打开面板，线程从宿主 `/context` 恢复（`executor:1`）——跨页面生命周期持久化有效。
- 结论：**通过**（视觉打磨与移动端见下一轮，以 ui-dev 最终版为准）。

### V7. 自动拒绝倒计时集成（可选插件）与暂停策略（2026-10-31 修订）

- 面板会只读探测 `/dsh-approval-timeout/status`，显示剩余秒数 chip（剩余 ≤15s 变危险色）。
- 最初实现为「打开面板即自动暂停 / 首次提问自动暂停」，用户反馈“倒计时被默认取消了”，因此改为**可配置且默认保守**：
  - `timeoutAutoPause`：`on-send`（默认，仅真正开始提问时暂停）/ `on-open` / `off`；
  - 自动暂停前重新探测状态：若存在**其它**未取消的待审批项则拒绝自动暂停并 toast 提示
    （因为 `dsh-approval-timeout` 的 `/cancel` 是全局的，会一次取消所有待审批项的倒计时）；
  - 只有用户**显式点击**倒计时 chip 才执行全局取消（tooltip 已注明会同时取消其它项）。
- 复核：`/context.features.timeoutAutoPause = "on-send"`；`/diag.config.timeoutAutoPause = "on-send"`。
- 说明：该插件取消后不可恢复；此前测试期被取消的倒计时无法恢复（属于测试会话，可归档/决定后清理）。
- 结论：**按用户反馈调整并验证配置生效**；真实点击暂停路径待用户真机确认。

### V8. 单元测试

`node tests/unit.mjs`：20/20 通过（审查四段材料解析、PENDING_ACTION（native/PTC）、审查结论解析
（含容错）、canonical JSON、请求识别、预设规范化、边界值等）。

## 未覆盖 / 已知限制

1. **Team Lead 会话的 auto-review 请求捕获路径**未解释（其他会话可正常捕获）。已实现 advisory 兜底，
   且兜底流程经真实 LLM 验证；最终以用户实际会话行为为准。
2. **审批决策点击**（允许一次/拒绝）是用户专属动作，自动化测试没有代替用户点击；面板按钮复用
   `PendingApproval.answer()`（官方同一动作），已通过类型与调用路径核对，待用户真机点一次确认。
3. **移动端布局与暗色主题**的最终视觉验收以 ui-dev 完成后的截图为准（见 `approval-consult-shots/`）。
4. 线程存于宿主内存：DSH 重启后随审批消失（符合预期，已在 README 说明）。
5. `devWatch` 热重载会重置插件内存状态：开发期若在审批等待中修改 `impl.js`，pending 记录会丢失；
   生产使用可关掉 `devWatch`。

### V9. 一致性修复：「审批已结束」误报（用户真机发现，2026-10-31）

**现象**：用户手机上面板显示「审批已结束」，但官方审批卡片仍在等待（截图：会话「写入 ui 文件并报告结果」）。
**根因**：
1. 该测试会话的审批由宿主 approval 服务维护；开发期我反复热重载宿主实现（devWatch），每次重载清空插件内存里的 pending 记录；
2. `/context` 对「记录不存在」返回 `pending:null`，客户端把它当成「审批结束」并永久置 `resolved`；
3. 官方审批卡片不依赖本插件，所以仍然显示 —— 于是一边「等待审批」、一边「审批已结束」。

**修复（三层）**：
1. **状态跨热重载保留**：宿主状态放进 `globalThis.__DSH_APPROVAL_CONSULT_STATE_V1__`，devWatch 重载复用 pendings/线程/捕获缓存，只重建瞬态 job/监听器；
2. **从会话日志重建**：`/context` 找不到记录时，扫描 `approval/asked`（没有对应 `approval/decided` 即仍在等待），结合同 callId 的 `tool/call` 参数重建 pending 与 advisory 审查材料；重建记录自行检查 `approval/decided` 以判定真正的结束；
3. **客户端以 PendingApproval 为准**：只要客户端仍持有未失效的 `PendingApproval`，`/context` 的 `pending:null` 或 `resolved:true` 一律视为「上下文暂未同步」——显示「审批仍在等待，正在同步咨询上下文…（重试）」并每 1.5s 自动重试，**绝不**切换到结束态；`/ask` 返回 409 时同样先看客户端 pending 再决定是否结束。

**复核（2026-10-31 02:0x，真实宿主）**：
- `GET /context?sessionId=session-d22d97a3…`（热重载后的缺失记录）→ `consultKey: "re:62"`, `pending.toolName: "pwsh"`,
  `pending.resolved: false`，`reviewer.available: true, advisory: true`；
- `POST /review` → `{risk:"medium", decision:"allow"}`；
- `POST /ask`（reviewer）+ `/poll` → 正常流式回答，`cacheReadTokens 4096 / totalTokens 4474`；
- 语法检查与 20 项单测通过。
- 结论：**修复并用真实宿主验证**；客户端呈现需刷新页面加载新 `lib/client.js` 后确认（见用户回归步骤）。

## 最终一轮（client 定稿后）与环境限制

> 2026-10-31 下午补做了**真实浏览器 dogfooding**（Playwright 操作真实 GUI，壁纸主题 + 真实审批），
> 发现并修复 10 个真实问题（含壁纸主题下面板透明这一严重问题），详见 [`DOGFOOD.md`](DOGFOOD.md)；
> 修复后的新截图 `dogfood-05/06/08/10/12/13/14` 取代本文件下方早期截图作为最新视觉基线。

时间：2026-10-30 23:00–00:10（Asia/Shanghai）。client 定稿于 23:08（`lib/client.js`，node --check 通过）。

- **真实审批链路复验（宿主）**：新建 workspace-write 会话触发 sandbox 提权审批，`/diag` 正常记录 pending
  （`ac:97` 等），`/context` 返回 executor/reviewer、审批理由、`needsClassification`；`/history` 在审批结束后
  返回线程；注入在超时结束后按 step 边界落盘（见 V5）。
- **client 修复项（demo DOM 断言，ui-dev 执行）**：打开面板自动暂停倒计时、advisory CTA 只在审查 tab、
  结束态隐藏 CTA/决策/倒计时、`⚖`→`!`。截图 `ui-12/ui-13` 为修复前，`ui-07…ui-11` 为定稿前视觉基线。
- **未能在最终版 client 上重跑"真实审批 + 面板点击"**，原因（环境侧，非插件缺陷）：
  1. Playwright 通过浏览器扩展接管的是用户本机 Edge；期间本机网络/VPN 抖动，Edge 内所有
     `http://127.0.0.1:3456/api/*` 请求返回 `net::ERR_NETWORK_CHANGED`，Playwright 无法再导航/求值；
  2. 改用独立的 wincu agent 浏览器 + `dsh web` 打印的带 token URL 可以正常打开 GUI 和会话，但该客户端被宿主视为
     非 owner 的远端连接，审批应答链不可用（审批请求立刻 `unavailable`），因此不能作为审批 UI 的验收环境；
  3. 同一时段 auto-review 的 reviewer 调用多次 `TRANSPORT/TIMEOUT`，按 fail-closed 拒绝工具调用，
     限制了自动化操作。
- **已用真实数据验证过的 UI 能力（定稿前同一代码族的近似版本，功能路径一致）**：
  胶囊在真实审批时可见（`lead-pill-during-approval.png`）；面板打开、执行 AI 预设立式流式回答、
  缓存用量与「已保存到会话」标记（`lead-panel-executor-2.png` 的 DOM 文本记录）；结束态、
  只读历史面板与「💬 审批咨询记录」入口（`lead-history-panel.png`）。
- **结论**：宿主全链路与 UI 状态机已验收；最终版 client 的**真实审批点击回归**受本机网络限制未完成，
  列为交付遗留项（用户 30 秒即可完成，见下）。

### 用户侧 30 秒回归清单（最终版 client）

1. 新建会话（保持"工作区内修改"），让 Agent 往 `<user-home>\` 写一个文件 → 出现审批卡片；
2. 点右上角「审批有疑问？」→ 面板应打开；默认策略下倒计时**继续**（仅显示 chip），只有点 chip 才暂停
   （若你已把配置改成 `on-open`，则打开即暂停并 toast 提示）；
3. 切「审查 AI」→ 点「让审查 AI 重新评估」→ 几秒后出现 风险/结论/理由 → 提一个预设问题，看流式回答；
4. 切「执行 AI」→ 点预设问题 → 看流式回答与「已保存到会话」；面板里点「拒绝」或「允许一次」；
5. 关闭面板 → 对话流末尾应出现「💬 审批咨询记录 · N」→ 点开只读回看。
   任何一步异常时把 `GET /dsh-approval-consult/diag` 的结果发给维护者。

### V11. 审批结束后「转达给执行 AI」仍可点（用户真机发现，2026-10-31）

**现象**：审批已结束（已拒绝）的面板里，审查 AI 回答下方仍显示可点击的「转达给执行 AI」。
**修复**：
- 客户端：`ended`（resolved/decided）时不再渲染该按钮；`relayThread()` 增加防御性拦截（toast `relayEnded`）。
- 宿主：`/relay` 对已结束记录返回 `409 approval-resolved`（结束后的咨询只读，避免把“事后说明”当成授权通道）。
**复核（真实宿主）**：对已拒绝的历史会话 `session-4f06b2bf…` 调 `/relay` →
`{"ok":false,"code":"approval-resolved","error":"本次审批已经结束，转达按钮已关闭；结束后的咨询记录只支持回看。"}`；
`/diag.stats.injections` 未增加。语法检查 + 21 项单测通过。
**说明**：如果以后确实需要“拒绝后给执行 AI 留一句原因”，应作为独立的“决定附言”功能实现（目前不支持）。

### V12. 缺插件自适应 + 常用问题自定义（2026-10-31 晚，真实宿主 + 真实浏览器）

**能力检测（宿主）**：通过 `ctx.registry` 的插件 runtime `name` 检测，失败静默降级。
- 已装 auto-review：`/diag.config.reviewerAvailable = true`；用 devTools 覆盖 `reviewerMode:'off'` 后
  `/context` 返回 `reviewer:null, features:{compare:false, reviewerAvailable:false}`，`/ask`(reviewer) 与
  `/review` 均返回 `409 reviewer-unavailable`；客户端实测只剩「执行 AI」tab、无「双问」、无任何审查 AI 文案
  （截图 `adapt-01-executor-only.png`）。`reviewerMode` 恢复 `auto` 后恢复正常。
- 已装 approval-timeout：`timeoutAvailable=true`；devTools 覆盖 false 后：`/context.features.timeoutAvailable=false`，
  客户端**一次 `/dsh-approval-timeout/*` 请求都没有**（浏览器侧 fetch 计数 0），面板无自动拒绝/倒计时/暂停按钮，
  也没有任何“未安装”提示；面板功能正常。另用 Playwright 路由把该接口改 404 也验证同样结果。

**常用问题自定义（真实链路）**：
- `GET /presets` 返回生效值/defaults/config/source/limits；`POST` 保存后 `data/presets.json`（UTF-8，node 读回正确）
  与 `/context.presets` 同步；`POST /presets/reset` 删除文件并回退默认。
- 校验实测：非字符串 → `bad-presets`；301 字 → `preset-too-long`。
- 面板「常见问题 → 编辑」实测：加载 5+5 条、新增行、修改第一条、保存 → toast「常用问题已保存」、返回问答视图、
  chips 立即出现自定义问题；`恢复默认` 需二次确认、恢复后输入框回到内置问题并 toast；手机 390×844 编辑器无横向
  溢出、底部操作条固定可见（截图 `presets-02-editor-desktop.png` / `presets-03-editor-mobile.png`）。
- 单测 23/23 通过（新增 `normalizeReviewerMode`、插件名匹配、null 结局等）。

**未覆盖**：真实“卸载 auto-review/approval-timeout 后再启动”端到端（当前用 devTools 强制开关模拟同一代码路径）；
真机 iPhone 键盘与 safe-area；亮色主题实拍。

### V13. 「有结论却显示没有结论」+ 倒计时状态错标（用户真机发现，2026-10-31 晚）

**现象 A**：审批卡片明确写着「Auto review 拒绝了此调用：…」，但咨询台「审查 AI」tab 显示「审查材料已就绪，但还没有结论」。
**现象 B**：审批卡片显示「倒计时已取消」，咨询台却显示「还剩 32s」；最后审批仍被自动拒绝。

**A 的根因（三层）**：
1. 部分会话的 auto-review 审查请求没有被本插件捕获（`/debug/inspect` 该 session `reviews=0`，
   而同时段其他 session 捕获正常）——`llm/stream` 按 agent 作用域派发，本插件给每个 agent 绑的
   监听器在 **agent 对象被重建后仍按 sessionId 去重**，旧监听器绑在已死的 ctx 上，导致再也收不到审查请求。
2. 即使捕获不到，**审批理由本身就带着 auto-review 的最终结论**（deny / failed 两种固定前缀）。
3. `matchReview` 只在同 session 内找，跨 session 的高置信匹配缺失。

**A 的修复**：
- per-agent 捕获器改为按 **agent 对象身份**判断，对象重建即换绑；`sweep()` 与 `/diag` 时也会重新核对（`impl.js`）。
- `matchReview` 增加跨 session 兜底：仅接受「工具名相同 + 参数完全一致或审查理由被审批理由原样包含 + 120s 内 + 唯一命中」。
- **从审批理由合成审查记录**：识别 `Auto review denied tool "X": <reason>` 与
  `Auto review of tool "X" failed; ...`，生成 `synthetic:true` 的审查记录（deny 结论 / 失败错误），
  UI 显示结论与理由、badge「取自审批理由」，材料齐全时仍可追问。
- 验证：devTools `POST /debug/synthetic-approval` 造一条带 deny 理由的 pending，`/context.reviewer` 返回
  `available:true, classified:true, synthetic:true, decision:"deny", reason:"测试用：…需要用户明确授权。"`；
  `POST /debug/drop-pending` 清理。单测 24/24（新增 verdict 解析用例）。

**B 的根因与修复**：`dsh-approval-timeout` 客户端把卡片 key（`approval:<uuid>`）去匹配宿主
`callId`，永远匹配失败后退回 `list[0]`；列表里更早一条「已取消」的旧审批会让新卡片误显示
「倒计时已取消」。用户确认该插件也是他做的并授权修改；已打最小补丁（优先选仍在计时的最新一条），
备份 `client.js.bak-20261031`，详见 [`PATCHES.md`](PATCHES.md)。
验证：在旧取消记录仍在 `/status` 的情况下新建审批，官方卡片正确显示「拒绝（60s）」+「取消倒计时」。

**B2（用户 21:05 截图）**：在咨询面板点「暂停倒计时」（外部 `/cancel`）后，官方卡片仍继续倒计时，
归零显示「已超时」但不再触发。根因：timeout 客户端只在**自己按钮被点**时才置 `cancelled`，收不到外部取消通知。
补丁 2：卡片存在期间每 1.5s 查 `/status`，宿主列表非空且全部 `cancelled:true` 时把卡片标成「倒计时已取消」
（`PATCHES.md` 第 2 节，备份 `client.js.bak-20261031b`）。
验证（**未触碰真实审批**）：空白页注入伪 `[data-approval-key]` 卡片 + Playwright 路由 mock `/status`，
先返回计时中、2.5s 后返回已取消 → 卡片从 `拒绝（56s）/取消倒计时` 在 2.8s 内变为 `拒绝/倒计时已取消(disabled)`。

**未覆盖**：没有再次触发一次真实的 auto-review 拒绝来端到端截图（需要用户点允许/拒绝，会打断会话）；
合成结论没有 `risk`（审批卡片不提供），UI 只显示 deny + 理由；跨 session 兜底只在唯一高置信匹配时生效；
真实（非 mock）的“外部取消 → 卡片同步”场景未在在线审批上重演（有意避免取消真实审批的自动拒绝保护，
用户可在场时手动点一次官方「取消倒计时」观察，或下次咨询面板暂停时留意）。

### V14. 发布前硬化（兼容性 / 安全默认 / 数据目录 / i18n，2026-11-01）

- **安全默认值**：`cordis.patch.yml` 改为 `devWatch: false`、`devTools: false`；`cfg.devTools` 缺省也改为
  `false`（显式 true 才开放 `/debug/*`，其中的 inject/synthetic-approval 能写会话/造 pending）。
  本地开发用 profile patch 覆盖（该覆盖的写入待用户授权；当前运行进程仍是旧配置 true，重启后生效）。
- **用户数据目录与包目录解耦**：默认 `~/.dsh-approval-consult`；`--profile` 启动时推导 profile 数据目录；
  支持 `dataDir` 配置与 `DSH_APPROVAL_CONSULT_DATA`；兼容旧版包内 `data/presets.json`（读取并在保存时迁移）。
  验证：`/diag.config.dataRoot = <DSH_HOME>-approval-consult`；`POST /presets` 写入
  `presets.json`、`POST /presets/reset` 删除；25 项单测含目录优先级（显式/profile/--profile/home 兜底）。
- **审查策略防漂移**：捕获真实 auto-review 请求时自动刷新 `REVIEW_POLICY_TEXT`
  （`reviewPolicySource: bundled → captured`），DSH 升级后无需重新抽取；仍保留 `tests/extract-review-policy.mjs`。
- **i18n 一致性**：`tests/locale-parity.mjs` 校验 zh/en 字典 186 个 key 完全对齐、无空文案；CI 会跑。
- **槽位缺失降级**：`shell.overlay` / `conversation.chat.turnTail` 注册失败只告警，不拖垮页面；
  缺 turnTail 时只是没有历史入口。
- **包与合规**：`private` 移除、MIT `LICENSE`、`NOTICE.md`（DSH/auto-review 归属与 policy 来源）、
  `.gitignore`、`CHANGELOG.md`、`README.en.md`、`.github/workflows/ci.yml`（Ubuntu+Windows，Node 20）、
  `npm test` / `npm run check` 脚本、`docs/COMPATIBILITY.md`、`docs/PUBLISHING.md`。
- 检查结果：`node --check`（index/impl/client）通过；单测 25/25；locale 186/186；CI 配置已就绪。
- **未覆盖**：干净 profile / npm pack 安装、Firefox、真机 iPhone 键盘、npm 包名可用性（本机 npm 被
  PowerShell 执行策略拦住，需 `cmd /c npm view` 或发布时确认）。

## 复现命令（宿主侧，不经 UI）


```powershell
# 1) 诊断：路由、捕获数、存活会话权限预设、最近 LLM 分类
curl.exe -s http://127.0.0.1:3456/dsh-approval-consult/diag
# 2) 审查（advisory）重新评估
curl.exe -s -X POST http://127.0.0.1:3456/dsh-approval-consult/review -H "content-type: application/json" -d "{\"sessionId\":\"<sid>\"}"
# 3) 提问 + 轮询
curl.exe -s -X POST http://127.0.0.1:3456/dsh-approval-consult/ask -H "content-type: application/json" -d "{\"sessionId\":\"<sid>\",\"target\":\"reviewer\",\"question\":\"...\"}"
curl.exe -s "http://127.0.0.1:3456/dsh-approval-consult/poll?jobId=<jobId>&cursor=0"
```

> 注：路由有 `connection.requestRejection` 鉴权，命令行请求需带 GUI 的信任头/签名 cookie；
> 验证时实际使用的是页面内 `fetch`（同源、已登录）。

## 2026-11-12 · v1.2.1 候选 / DSH 0.2.2-rc.2 自动验证

本轮修改基于插件提交 `5b47676`，核对官方 DSH 标签 `dsh-v0.2.2-rc.2`、提交 `ddac96760b6edf8fa0fe17cbdcf0b512f4c12b2c`。没有启动 DSH Web/Desktop，也没有调用真实模型；以下结果不可视作实机验收。

### 已执行

- Windows 本地分别使用 Node **20.0.0** 和 **24.9.0** 执行 `npm test` 所列全部七个脚本：单元 26、安全 15、安全生命周期 13、兼容性 19、客户端生命周期 8，共 **81 项**全部通过；另有 zh/en 212 key 对齐、CSS class 检查通过。
- 两个 Node 版本均通过 `node --check lib/impl.js`、`lib/client.js`、`lib/index.js`。
- Node 24.9.0 执行 `node tests/upstream-contract.mjs <rc.2 源码目录>`：直接使用官方 `snapshotAutoReview` 和 `reviewMessages` 处理构造的 native/PTC 日志，输出交给本插件解析，调用模式、名称、参数、schema 和历史计数均匹配。`review-policy.txt` 与官方常量逐字一致。
- 通过公开宿主钩子和 HTTP 路由的内存测试覆盖：新旧审查请求关联、原始前缀保留、侧调用身份、参数/schema 完整性、错误终态、插件 ACTIVE 状态、PTC 重建、回收/超时取消。客户端执行真实函数，控制请求完成顺序，覆盖切换面板、乱序响应、停止轮询、完整快照与增量并发、动态导入中卸载。
- CI 已配置 Ubuntu/Windows × Node 20/24；Node 24 上另检出固定官方源码提交运行 upstream 检查。远端 CI 本轮未运行。

### 未覆盖与后续人工验收

- rc.2 真正启动插件、官方权限插件 scope 组合、真实模型缓存/计费、图片提供方、Web/Desktop 1440×900 与 390×844 UI，仍需使用有效 DSH profile 实机验收。
- 日志重建的 advisory 材料是保守兜底，不保证等价于官方完整审查历史；缺失 PTC binding schema 时不会猜测定义。官方审批仍由用户决定。
- 未发布 npm、GitHub Release，也未推送仓库分支；源码和本地安装包为待发布候选。
