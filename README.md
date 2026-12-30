# 审批咨询台 · dsh-approval-consult

[![ci](https://github.com/0tests/dsh-approval-consult/actions/workflows/ci.yml/badge.svg)](https://github.com/0tests/dsh-approval-consult/actions/workflows/ci.yml)
[![license: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![npm](https://img.shields.io/npm/v/dsh-approval-consult.svg)](https://www.npmjs.com/package/dsh-approval-consult)
[![已验证支持 DSH Web 0.4.1-alpha.1](https://img.shields.io/badge/DSH%20Web-0.4.1--alpha.1-315ec3.svg)](https://github.com/0tests/dsh-approval-consult/blob/v1.7.0/docs/COMPATIBILITY.md)
[![已验证支持 DSH Web 0.4.0-rc.2](https://img.shields.io/badge/DSH%20Web-0.4.0--rc.2-246293.svg)](https://github.com/0tests/dsh-approval-consult/blob/v1.7.0/docs/COMPATIBILITY.md)
[![已验证支持 DSH Web 0.3.0-rc.5](https://img.shields.io/badge/DSH%20Web-0.3.0--rc.5-16803c.svg)](https://github.com/0tests/dsh-approval-consult/blob/v1.7.0/docs/COMPATIBILITY.md)

> [English](README.en.md) · 中文
>
> 在 DSH（DeepSeek Harness）里，当某个工具调用正在等待你审批时，让你可以**分别**问「执行任务的 AI」和「自动审查 AI」，把风险问清楚再决定；有用的问答会自动留在会话里，不会“选完就忘”。

这是一个本地 DSH 插件（宿主 Cordis 插件 + Web 面板 + 可选 DSH Go 原生面板），无构建步骤、无第三方运行时依赖。

**v1.7.0 已验证支持 DSH Web 0.4.1-alpha.1、0.4.0-rc.2 和 0.3.0-rc.5**，保留[此前支持的 0.4、0.3 和 0.2 版本](https://github.com/0tests/dsh-approval-consult/blob/v1.7.0/docs/COMPATIBILITY.md)。已有用户升级后重启 `dsh web` 即可，无需改配置。

**[0.4.1-alpha.1 的 Auto 审查](https://github.com/deepseek-ai/deepseek-harness/blob/dsh-v0.4.1-alpha.1/docs/upgrade-guide/v0.4.1-alpha.1/auto-review-response-review/guide.zh.md)改为按整次回复判断。** 审查出错且宿主请求你确认时，先查看整批工具和参数预览。允许或拒绝一次会影响清单中的每一项。审查明确拒绝其中任意一项时，整批停止，咨询台不会弹出人工审批。

在 Windows 上折叠侧栏时，咨询入口会避开左上角菜单。发送图片前如果模型或服务商发生变化，咨询台会暂停这次发送，保留草稿并提示你确认。模型只返回工具调用时，自动重试仍使用最初的模型和上下文。

子代理继承父会话历史时，面板只显示本次工具调用附带的说明。恢复旧审批时，即使后面的步骤复用了调用编号，原说明也会保留。

如果你在 0.4 中为自动审查单独选了模型，咨询台会把追问发给本次实际参与审查的模型。两侧可以使用不同的服务商。普通单项审批缺少原审查请求时，面板会在重新评估前显示将要使用的会话主模型。

[DeepSeek V4.1 Flash 1214](https://api-docs.deepseek.com/zh-cn/quick_start/pricing/) 继续使用 `deepseek-flash`。宿主刷新模型列表后，咨询台会重新确认执行和审查通道的图片输入能力。

DSH Go 本机引擎可从聊天页 **「＋ → 审批咨询」** 打开面板，读完回答后收起面板，在原卡作决定。[DSH Go 安装与入口](docs/DSH-GO.md)

---

## 为什么需要它

当 DSH 显示工具审批卡，你可能想先知道这条命令会改哪些文件，或同一批里的另一项调用有什么风险。咨询台让你在作决定前直接提问。

- 悬浮胶囊 → 面板（桌面右侧抽屉 / 手机底部弹层）；
- 「执行 AI」「审查 AI」两条独立通道，可自由选择问谁，也可以「双问」；**没装官方自动审查插件时自动降级为只问执行 AI**（不显示审查 AI 相关入口与文案，`reviewerMode` 可强制开关）；
- 常用问题一键发送，回答流式输出；**常用问题可在面板内直接编辑**（新增/删除/排序/恢复默认），
  持久化到 `~/.dsh-approval-consult/presets.json`（DSH 以 `--profile` 启动时落在该 profile 数据目录；
  可用 `dataDir` 配置或环境变量 `DSH_APPROVAL_CONSULT_DATA` 覆盖）；
- 执行 AI 的问答自动注入会话（AI 下一步就能看到；官方 Chat 默认隐藏普通 context 行，所以用户回看入口是面板线程与「咨询记录」历史面板）；
- 审查 AI 的回答默认不进主对话，点「转达给执行 AI」才注入（仅审批等待期间可用；结束后记录只读，不能转达）；
- 看完直接在面板里「允许一次 / 拒绝」，和官方审批卡片是同一个动作；
- 面板里能看到执行 AI / 审查 AI 的实时回答、缓存命中与「已保存到会话」标记；
- 安装了 `dsh-approval-timeout` 时显示匹配当前调用的倒计时。对仅提供全局取消接口的版本，暂停所有倒计时需要用户明确确认；回看历史只读取记录。

---

## 安装

插件本身要求 Node.js ≥ 20。运行 DSH 0.4.1-alpha.1、0.4.0-rc.2 或 0.3.0-rc.5 请使用宿主要求的 Node.js `^24.22.3 || >=26.13.1`。

### 方式 A：npm

将 [npm 包](https://www.npmjs.com/package/dsh-approval-consult) 安装到 Web 使用的 profile，随后重启 `dsh web`。

```sh
dsh plugin --profile web add dsh-approval-consult@latest
```

pnpm 11 默认有 [24 小时的发布等待期](https://pnpm.io/settings/dependency-resolution#minimumreleaseage)，因此 `@latest` 可能暂时选中旧版。
如果 DSH 提示版本不兼容，可以等新版本发布满 24 小时后重试，或核对发布说明后将 `@latest` 换成指定版本（如 `@1.7.0`）。pnpm 可能会为该版本记录等待期例外。

### 方式 B：从 Release 安装（tarball）

1. 在 [GitHub Release](https://github.com/0tests/dsh-approval-consult/releases/tag/v1.7.0) 下载
   `dsh-approval-consult-1.7.0.tgz`；
2. 打开 DSH Web → 左侧「插件」→「添加插件」→「安装第三方插件」，填这个 tarball 的绝对路径，
   或直接填下载链接
   `https://github.com/0tests/dsh-approval-consult/releases/download/v1.7.0/dsh-approval-consult-1.7.0.tgz`；
3. 安装完成后点「立即启用」，重启一次 `dsh web` 更稳。

### 方式 C：本地目录（源码 / 开发）

1. `git clone https://github.com/0tests/dsh-approval-consult`；
2. 打开 DSH Web →「插件」→「添加插件」→「安装第三方插件」，输入该目录的绝对路径；
3. 安装完成后点「立即启用」。

### 方式 D：会话内

让 Agent 用 `plugin_manager` 的 `install_bundle` 安装该 tarball / 目录 / npm 包（需要审批权限）。

> **桌面端（DSH Desktop）**：桌面端内部是同一套 Web 应用，插件不用改代码，但要装进桌面端使用的
> `desktop` profile（它只启动这一个 profile）。步骤与验收清单见 [`docs/DESKTOP.md`](docs/DESKTOP.md)。

> 发布默认 `devWatch: false`、`devTools: false`（安全默认）。本地开发时可在 profile 的
> `cordis.patch.yml` 覆盖：`- id: approval-consult` → `devWatch: true` / `devTools: true`。
> 以本地目录（link）安装且打开 devWatch 时，`lib/impl.js` 改动会自动热重载；`lib/client.js` 的改动由
> DSH 的 client-hmr 自动热更到已打开的页面。修改 `package.json` / `cordis.patch.yml` 后建议重启一次 DSH。

---

## 使用

1. 等待 DSH 发出工具审批请求，例如沙箱临时提权或自动审查故障后转人工。
2. 等待审批时，点当前对话输入区上方的「审批有疑问？」即可打开咨询。要移动入口，右键点击它（触屏长按，键盘聚焦后按菜单键或 Shift+F10），选择「调整位置」。拖到窗口内想放的位置，也可以用方向键微调，再点「完成」。位置保存在当前客户端；调整时点「恢复默认」可回到输入区旁。DSH Go 可从聊天「＋」进入咨询。
3. 点胶囊打开面板：
   - 顶部：状态、工具名；若装有 `dsh-approval-timeout` 会显示倒计时与暂停入口（没装则完全不做这件事）；
   - 上下文卡片：风险等级/审查结论/理由、审查依据条数、工具参数（可展开）、执行 AI 上一步说明；
   - Tab：执行 AI / 审查 AI（未装自动审查插件时只有执行 AI）/ 双问（同上）；
   - 预设问题 chips：点一下即发送；点右侧「编辑」可新增/删除/排序/恢复默认，保存后立即生效；
   - 输入区：自由提问，支持追问；回答流式显示，并标注缓存命中/输入/输出 token；
   - 底部：拒绝 / 允许一次。
4. 读完再决定。执行 AI 的问答会以「审批咨询记录」注入会话；审查 AI 的回答可点「转达给执行 AI」（审批结束前）。
5. 审批结束后面板保留全部问答（banner 提示已结束），可继续阅读或关闭。

若 DSH Web 的审批事件缺少能关联宿主记录的调用标识，面板会提示缺少材料，原卡的决定按钮仍可使用。

### 审查 AI 使用哪些材料

- **0.4.1-alpha.1 整批审批**。咨询台按当前会话和步骤核对每项工具的调用编号、名称和顺序。审查失败时没有有效结论。捕获到原始请求后可以继续提问，缺少原始请求时只提供执行侧咨询。整批审批不做单项重评。清单无法核实时，请回到 DSH 原卡确认范围并决定。

- **已匹配到旧版单项官方审查**：展示该次审查的风险、决定、理由和依据条数；支持四段材料和逐条 JSON 消息。追问使用独立的解释提示词和本次审查材料。
- **普通单项审批**。沙箱提权等审批缺少官方审查记录时，材料完整才提供「让审查 AI 重新评估」。重评使用会话主模型和单项策略，仅供参考，不会产生官方决定。

### 没有装自动审查插件时

宿主启动时通过 cordis 插件注册表检测 `experimental-auto-review` 是否在运行（`reviewerMode: 'auto'` 默认）：

- **未安装/未启用**：`/context.features.reviewerAvailable = false`，客户端隐藏「审查 AI」tab、双问、审查侧文案与「重新评估」入口，只保留「执行 AI」问答；宿主 `/ask`、`/review` 对 reviewer 也直接返回 `409 reviewer-unavailable`（防止旧页面/脚本绕过）。
- **已安装**：恢复双通道；也可用 `reviewerMode: 'on' / 'off'` 强制开关。

---

## 配置

在 profile 的 `cordis.patch.yml` 中覆盖本插件的 `config`（或在 bundle 的 `cordis.patch.yml` 中修改后重启）：

| 键 | 默认 | 说明 |
| --- | --- | --- |
| `devWatch` | `false` | 宿主实现文件变化时自动热重载（本地开发用 profile patch 打开；生产保持 false） |
| `maxQuestionChars` | `2000` | 单条提问长度上限 |
| `maxConcurrentJobs` | `3` | 同一审批下并发回答数上限 |
| `executorMaxTokens` | `4000` | 执行 AI 侧回答预算（代码内再按 ≥3000 兜底） |
| `reviewerMaxTokens` | `2400` | 审查 AI 侧回答预算（代码内再按 ≥1800 兜底） |
| `threadTtlMs` | `7200000` | 线程在宿主内存中的保留时间 |
| `timeoutAutoPause` | `on-send` | 保留旧配置值 `on-send`、`on-open`、`off`；对仅提供全局取消的倒计时插件，暂停需手动确认 |
| `reviewerMode` | `auto` | 审查 AI 能力：`auto` 按官方自动审查插件是否安装/启用自动检测（没装时只保留执行 AI）；`on` 强制显示；`off` 强制只问执行 AI |
| `presets` | 内置 | `{ executor: [...], reviewer: [...] }` 部署默认常用问题；用户在面板里编辑后以 `<数据目录>/presets.json` 为准（优先于本配置） |
| `dataDir` | 自动 | 用户数据目录。默认 `~/.dsh-approval-consult`；`--profile` 启动的 DSH 用该 profile 的 `data/approval-consult`；也可用 `DSH_APPROVAL_CONSULT_DATA` 覆盖 |
| `devTools` | `false` | 开放 `/debug/*` 排障接口（含会话注入/能力开关，生产务必关闭） |

> 数据目录优先级：`dataDir` / `DSH_APPROVAL_CONSULT_DATA` > `$DSH_PROFILE_DIR/data/approval-consult`
> > `--profile` 推导 > `~/.dsh-approval-consult`。npm 安装升级不会覆盖用户配置。
> 旧版本写在包内 `data/presets.json` 的配置会自动读取并在下次保存时迁移到新位置。

---

## 设计要点

### 1. 双通道、互不污染；上下文缓存命中

- **执行 AI 通道**：捕获主对话最近一次请求的完整 `GenerateOptions`（provider/model/system/tools/messages/toolHistory 原样保留），只在其后追加一条 user 消息。因为前缀逐字节一致，provider 的 prompt cache 基本全部命中（实测 63.6 万输入 token 中 63.4 万为缓存命中，97%–99.7%）。
- **审查 AI 通道**：分类使用官方审查策略。解释与追问复用此次审查的材料与判定，使用独立的咨询提示词；缓存命中由模型提供方报告。
- 两条通道都带 `[[approval-consult-side-query]]` 哨兵 + `WeakSet` 重入保护，绝不会被本插件自己的 `llm/stream` 监听器再次捕获，也不会递归。

### 2. 只旁路、不接管

| 事件 | 本插件的动作 |
| --- | --- |
| `llm/stream` | 透传所有 chunk，仅记录审查/主对话请求；绝不改写请求、绝不吞 chunk |
| `tools/pre-execute` | 记录待执行调用的参数，然后 `next()` |
| `approval/request` | `prepend` 登记 pending（赶在浏览器应答者之前），最终原样返回 `next()` 的结果 |

不改 `req.signal`（`dsh-approval-timeout` 依赖它）、不替换官方审批卡片、不全局拦截键盘、不读其他插件 DOM。

### 3. 问答留存

执行 AI 的回答完成后，宿主用 `agent.inject()` 注入一条：

```js
{
  role: 'user',
  source: { kind: 'approval-consult', form: 'notice', summary: '审批咨询：…' },
  content: [{ type: 'text', text: '【审批咨询记录 · …】…' }],
}
```

它在下一个 step 被 `user/message` 落盘（`surfaceOp: 'append'`），因此：

- 模型下一轮就能看到（实测模型会明确说“我把它当作记录数据，不当成额外指令执行”）；
- 会话日志里以 `source.kind = 'approval-consult'` 的上下文消息保存，可回放、可 fork，不会因为“选完就忘”而丢失；
- 官方 Chat 的 `isVisibleChatNode` 默认隐藏普通 context 行，所以**聊天流里不会出现额外一行**；需要回看时用面板内的线程，或对话流末尾的「💬 审批咨询记录」入口（只读历史面板）。

审查 AI 的回答不自动写入；只有用户点「转达给执行 AI」才注入（`phase: 'reviewer'`）。转达只允许发生在审批等待期间：审批一旦结束（允许/拒绝/超时），面板进入只读状态，转达按钮隐藏，宿主也会以 `409 approval-resolved` 拒绝迟到请求（避免把“事后说明”当成授权通道）。

### 4. 会话状态在宿主侧

线程按 `consultKey` 存在宿主内存：手机和电脑打开同一审批看到同一份问答，页面刷新（甚至 client HMR）后重新打开面板会从 `/context` 恢复线程。

### 5. 审查上下文兜底

普通单项审批的重评使用 `REVIEW_POLICY`。参数或工具定义缺失、材料超限时关闭重评。整批审查使用宿主的原始请求，跳过压缩和重试消息，不把失败原因当作模型结论。

### 6. 能力自适应（缺插件不报错、不显示不该显示的内容）

- `reviewerAvailable`：按 cordis 插件注册表里是否有 `experimental-auto-review` 运行实例检测（`reviewerMode` 可强制 on/off）。缺插件 → 只问执行 AI。
- `timeoutAvailable`：同理检测 `dsh-approval-timeout`。缺插件 → 客户端完全不请求它的路由、不渲染倒计时 chip/提示条/暂停按钮（一个字都不出现）。
- 两项检测都只在宿主读取，失败时静默降级；客户端按 `/context.features` 渲染，不猜、不硬编码。

### 7. 常用问题（预设）可自定义

- 面板「常见问题 → 编辑」进入编辑视图：执行 AI / 审查 AI 分栏，支持新增、删除、↑↓ 排序、修改、恢复默认（两段式确认）、取消。
- 校验：每侧最多 10 条、单条 ≤300 字、去重、空行忽略；错误以面板内错误条展示。
- 持久化：保存到用户数据目录的 `presets.json`（默认 `~/.dsh-approval-consult/presets.json`，可用 `dataDir` / `DSH_APPROVAL_CONSULT_DATA` 覆盖；原子写；`POST /presets`），优先级 **用户文件 > `config.presets` > 内置默认**；`POST /presets/reset` 删文件回到默认。
- 保存后立即更新当前面板的 chips（宿主 `/context` 也同步），多标签页刷新后一致。

### 8. 一键复制审查意见

- 有单项审查意见时，「本次审批」标题行右侧出现「复制意见」（`data-approval-consult-copy-opinion`）。
- 复制出来的是一段可以直接粘进对话发给执行 AI 的纯文本，例如：

  ```text
  【自动审查意见】
  结论：拒绝
  风险：中
  工具：pwsh
  理由：该操作会不可逆地删除一个已存在的文件……误删会造成不可恢复的数据丢失。
  ```

- 内容只来自这次审批已经有的审查信息（结论/风险/工具/理由），**不发任何新请求**、不额外读取会话；
  理由保留原文（含 Markdown）。复制成功有 toast，失败有错误 toast（剪贴板不可用时自动退回 `execCommand`）。
- 缺自动审查插件时按钮根本不渲染，与「能力自适应」的其它部分一致。

---

## 宿主 HTTP 契约

客户端只发同源请求。新版宿主通过 `auth: 'required'` 验证身份，插件只接受有效的 owner 连接。共享查看者无法读取审批材料或代为提问。旧宿主继续使用 `connection.requestRejection`。

| 方法 | 路径 | 作用 |
| --- | --- | --- |
| GET | `/dsh-approval-consult/context?sessionId=&callId=&toolName=&consultKey=` | 待审批、两侧上下文、线程、预设 |
| POST | `/dsh-approval-consult/ask` | `{sessionId, callId?, toolName?, consultKey?, target, question}` → `{jobId, threadId}` |
| GET | `/dsh-approval-consult/poll?jobId=&cursor=` | 轮询流式结果的增量 |
| POST | `/dsh-approval-consult/cancel` | `{jobId}` 停止回答 |
| POST | `/dsh-approval-consult/relay` | 把审查 AI 回答/用户备注注入执行 AI 上下文 |
| POST | `/dsh-approval-consult/review` | 对符合条件的普通单项审批做 advisory 重新评估 |
| GET/POST | `/dsh-approval-consult/presets` | 读取/保存常用问题（`{executor?, reviewer?}`；最多 10 条、单条 ≤300 字） |
| POST | `/dsh-approval-consult/presets/reset` | 恢复默认常用问题（删除数据目录里的 `presets.json`） |
| GET | `/dsh-approval-consult/diag` | 默认返回聚合计数、能力开关和脱敏错误信息。开发诊断受 `devTools` 控制 |
| GET/POST | `/dsh-approval-consult/debug/{inspect,selftest,events,inject,features}` | devTools 排障（可用 `devTools:false` 关闭；`features` 可临时切换能力开关自测） |

细节见 [`docs/CLIENT-CONTRACT.md`](docs/CLIENT-CONTRACT.md)。

---

## 兼容性与边界

咨询台处理普通工具审批。DSH 0.3.0-rc.3 和 rc.4 的电脑操作授权卡默认在 30 秒后超时。应用访问和系统输入由 DSH 单独询问，请在官方卡片上确认。咨询台不会代答或取消该倒计时。

- **Web 与桌面端（DSH Desktop）**：桌面端内部跑的是同一套 DSH Web 应用（同一 `ctx.webServer`、同一套前端与
  `window.__ModuleLoader__` 客户端协议、同一批槽位），页面经 `dsh-app://app` 自定义协议反向代理到本地 host server。
  因此插件不需要改代码，**只需要装进桌面端使用的 `desktop` profile**（桌面端只启动该 profile）。
  安装方式与验证清单见 [`docs/DESKTOP.md`](docs/DESKTOP.md)。CLI / TUI 形态没有 UI，宿主插件本身无副作用。
- **兼容性验证** 在 DSH Web `0.4.1-alpha.1` 用本地模拟模型验证了整批转人工和明确拒绝两条路径。在 DSH Web `0.4.0-rc.2`、`0.4.0-rc.1`、`0.4.0-alpha.1` 至 `alpha.3` 和 `0.3.0-rc.5` 的独立环境中安装插件包，用本地模拟模型验证了双通道咨询、图片能力刷新、转达、拒绝和下一轮上下文。其他版本见[兼容性说明](https://github.com/0tests/dsh-approval-consult/blob/v1.7.0/docs/COMPATIBILITY.md)。
- **倒计时集成**：检测到插件时才读取倒计时状态。全局取消会影响所有待审批项，需要用户确认并收到成功回执。
- **可选的自动审查插件**。未安装 `@deepseek-ai/dsh-experimental-auto-review` 时只保留执行 AI 通道。审查侧的追问取决于本次可用的材料。
- **常用问题持久化**：用户编辑后写入 `<dataDir>/presets.json`（默认 `~/.dsh-approval-consult`；UTF-8、原子写入），优先于 `config.presets`；删掉该文件或点「恢复默认」即回到配置/内置默认。npm 安装升级不会覆盖用户配置，不写 profile patch。
- **与 `dsh-notify` / `mobile-fix` 等插件无冲突**：不依赖、不修改官方审批卡片 DOM；不占用其他插件的 slot id。
- **宿主接口**。通过 `approval/request`、`llm/stream`、`agent.inject()` 和会话事件对接 DSH。0.4.1-alpha.1 使用 `plugin:auto-review/review` 核对整批范围。旧版单项策略可用 `node tests/extract-review-policy.mjs <auto-review/src/index.ts 或 lib/index.js>` 提取。用 `npm run test:upstream -- <DSH 源码目录>` 回放对应版本（Node >=24.9）。
- **已知限制**：
  - 线程在宿主内存，DSH 重启后随审批一起消失（审批本身也不跨重启）；插件热重载会保留状态，若记录仍丢失则 `/context` 会从会话日志重建（`approval/asked` 未 decided 即仍在等待），重建的记录带 `consultKey: "re:*"`；
  - 重建只能恢复审批与审查材料，**旧的主对话请求无法回溯**，因此旧会话恢复后「执行 AI」可能显示上下文不可用（审查 AI 可用）；
  - 审查 AI 的可选「重新评估」是 advisory 参考，不是官方审批结论，不能替你授权；
  - 开发热重载会交接内存中的咨询状态。禁用插件或重启引擎会释放原实例中的咨询记录。
  - 思考型模型若把输出预算全花在 reasoning 上会没有正文，插件会显示明确错误并建议重试（侧调用预算已按 ≥3000/≥1800 兜底）。

---

## 目录

```
dsh-approval-consult/
├─ package.json            # bundle 清单 + dsh.client 声明 + npm scripts
├─ cordis.patch.yml        # 插入宿主插件行与配置（安全默认：devWatch/devTools=false）
├─ icon.svg  locale/{zh,en}.json
├─ LICENSE  NOTICE.md  CHANGELOG.md  README.en.md
├─ CONTRIBUTING.md  SECURITY.md
├─ .github/workflows/ci.yml
├─ lib/
│  ├─ index.js             # 稳定入口 shim（dynamic import + 可选 devWatch 热重载）
│  ├─ impl.js              # 宿主实现：捕获 / 侧调用 / HTTP / 注入 / advisory / 能力检测 / 预设存储
│  ├─ response-review.js   # 0.4.1 整批审批与审查请求匹配
│  ├─ dsh-go.js            # Go 原生面板
│  ├─ client.js            # 浏览器端：悬浮胶囊 + 抽屉/底部弹层 + 常用问题编辑器（无构建）
│  └─ review-policy.txt    # 官方 REVIEW_POLICY 兜底副本（运行时优先使用捕获到的真实策略）
├─ docs/
│  ├─ CLIENT-CONTRACT.md   # 客户端/宿主接口契约（唯一事实来源）
│  ├─ COMPATIBILITY.md     # 兼容性矩阵与缺插件降级行为
│  ├─ VERIFICATION.md      # 真实验收记录（环境、步骤、证据、限制）
│  ├─ DOGFOOD.md           # 真实使用记录与修复清单
│  ├─ PATCHES.md           # 对可选第三方插件（timeout）的本地补丁记录
│  ├─ PUBLISHING.md        # 发布前检查清单
│  ├─ ATTACHMENTS.md       # 图文上传（v1.1 实现）技术方案
│  ├─ DESKTOP.md           # 桌面端（DSH Desktop）适配说明
│  ├─ BACKLOG.md           # 待办与未完成需求
│  ├─ UI-NOTES.md          # 客户端自测表
│  └─ assets/              # README 截图
└─ tests/
   ├─ unit.mjs             # 宿主纯函数单元测试（25 项）
   ├─ locale-parity.mjs    # zh/en 字典 key 一致性
   └─ extract-review-policy.mjs
```

---

## 截图与验收证据

真实使用记录（dogfooding：像用户一样在真实审批里操作，发现并修复的问题清单）：[`docs/DOGFOOD.md`](docs/DOGFOOD.md)；
完整验收记录（环境、步骤、证据、限制、用户侧回归清单）：[`docs/VERIFICATION.md`](docs/VERIFICATION.md)。

| 桌面面板 | 移动端弹层 |
| --- | --- |
| ![桌面面板](docs/assets/panel-desktop.png) | ![移动端](docs/assets/panel-mobile-threads.png) |

| 倒计时提示条 | 结束态 | 常用问题编辑器 |
| --- | --- | --- |
| ![倒计时](docs/assets/countdown-banner.png) | ![结束态](docs/assets/panel-ended.png) | ![预设编辑](docs/assets/presets-editor.png) |

| 只读咨询记录 | 无自动审查插件时（仅执行 AI） |
| --- | --- |
| ![历史](docs/assets/history-panel.png) | ![仅执行 AI](docs/assets/executor-only.png) |

> 截图为面板本体（已裁掉宿主界面与壁纸），数据来自内置演示模式（`?consult-demo=1`），
> 不包含任何真实会话内容；更多开发过程截图保留在本地 `<local-shots-dir>\`，不随仓库发布。

---

## 开发与自测

```bash
npm run check   # 语法检查（index/impl/client）
npm test        # 单元、安全、生命周期、兼容性、客户端竞态 + locale/CSS 检查
```

界面迭代：URL 加 `?consult-demo=1`（或 `localStorage['dsh-approval-consult.demo']='1'`）进入演示模式：
胶囊常显、面板用内置 mock 数据、问答本地伪造流式，不发真实请求。

### 1.1 已发布 / 后续规划

- **1.1 已发布**：图文上传（[`docs/ATTACHMENTS.md`](docs/ATTACHMENTS.md)）、一键复制审查意见、
  流式中断恢复、侧调用「只发工具调用」自动重试；
- 后续（1.2+）：advisory 自动评估开关（manual / on-open / background）、决定附言（允许/拒绝时附一句原因给执行 AI）、
  更多语言、首次安装引导。

---

## 来源与许可

- 本插件代码：MIT（见 [`LICENSE`](LICENSE)）。
- `lib/review-policy.txt` 原样抽取自 `@deepseek-ai/dsh-experimental-auto-review`（DeepSeek Harness，MIT 许可）的
  `REVIEW_POLICY` 常量，仅用于「重新评估」兜底；**运行时一旦捕获到真实审查请求会用捕获到的策略文本自动覆盖**，
  避免 DSH 升级后过期。抽取脚本见 `tests/extract-review-policy.mjs`。
- 第三方归属与可选依赖说明：[`NOTICE.md`](NOTICE.md)。
- 相关文档：[兼容性矩阵](docs/COMPATIBILITY.md) · [发布前检查清单](docs/PUBLISHING.md) · [变更记录](CHANGELOG.md)。
