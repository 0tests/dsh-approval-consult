# 兼容性说明（COMPATIBILITY）

> 2026-12-30 更新。Web 宿主、源码回放、浏览器和真机的验证范围见[验收记录](VERIFICATION.md)。

## 1. 运行环境矩阵

| 项 | 已验证 | 说明 / 兜底 |
| --- | --- | --- |
| DSH Web | v1.7.0 在 `0.4.1-alpha.1` 和 `0.4.0-rc.2` 使用打包插件和本地模拟模型验证 | 旧版 `0.4.0`、`0.3` 和 `0.2` 的宿主测试见[历史验收记录](VERIFICATION.md)。源码回放见下文 |
| DSH Go | `v1.0.15`、`v1.2.0`、`v1.5.0`、`v2.3.3` 原生协议 | 检查原生面板、聊天加号入口和双设备订阅。真机系统键盘另行验收 |
| Node | 插件自身 `>=20.0.0` | 上述 DSH 0.4 版本与 0.3.0-rc.3 至 rc.5 要求 `^24.22.3 || >=26.13.1`。DSH 0.2.2 要求 Node >=24.9 |
| OS | Windows 11（真实），路径处理用 `node:path` | 无平台专属调用；macOS/Linux 预期可用（未实机验证，CI 跑 Ubuntu/Windows） |
| 浏览器 | Microsoft Edge / Chrome（Chromium 120+） | 依赖 `HTMLElement.showPopover` 时自动降级为 fixed 层；`color-mix()` 失败时回退到 CSS 变量兜底色 |
| 屏幕 | 历史桌面 1440×900 / 2552×1234、手机 390×844；本轮浏览器 393×852 / 852×393 | 模拟 330px / 200px 键盘遮挡；横屏短视口保留输入与发送，恢复高度后显示完整面板 |
| 主题 | 深色、浅色（token）、自定义壁纸主题（`--dsw-alias-bg-base: transparent`） | 面板自带不透明表面色，不依赖可能透明的主题底色 |
| 语言 | 简体中文、English（Web 文案键由测试核对） | 跟随 DSH locale；原生标签跟随 Go caps/event locale |

## 1.1 DSH 0.2.2 的额外宿主要求

0.2.2 把「原生工具执行 / PTC 工具执行」拆成了独立插件。只升级 DSH 而不挂载执行器时，
宿主的原生工具不会注册（agent 工具列表会少掉一批，`pwsh` 等会变成 `unknown tool`，
自动审查也会报 `pending native tool schema is missing or ambiguous`）。这是**宿主配置问题**，
与本插件无关；插件只要求：

- 原生工具执行已挂载：`@deepseek-ai/dsh-tool-executor-native`（在 profile 的 composition /
  `cordis.patch.yml` 里与 `dsh-tools` 同 scope 插入）；
- 本插件依赖的扩展面（见第 2 节）在 0.2.2-rc.1 中签名不变（已核对 `.d.ts` 与实机冒烟）。

## 1.2 DSH 0.2.2-rc.2

- 自动审查的 `messages` 从单条四段材料改为环境消息加逐条 JSON。最后一条为 pending tool-call，之前最近的同 mode/name tool-schema 提供定义；插件同时支持新旧格式，解释与追问使用独立系统提示及已关联的审查材料。
- 同步 rc.2 `REVIEW_POLICY`；从日志生成的 advisory 材料仍是保守重建，不代替官方授权。参数、schema 或路由缺失时不可用；不会把截断 JSON 当作完整证据。
- 子代理创建文本按 direct-parent-instruction/fact 分类，普通用户/SDK 文本按 user-instruction 分类，图片保持 fact，项目约束保持 constraint。
- 侧调用保留会话身份并使用 `purpose: approval-consult`；主请求捕获排除 auxiliary purpose，复制后的侧调用也不会再次捕获。
- Cordis `FiberState.ACTIVE`（2）才表示可选插件正在运行；PENDING/FAILED 等状态不开放对应入口。
- `approval/request`、`tools/pre-execute`、`llm/stream`、`agent.inject()`、`PendingApproval.answer()`、`uiSession.adapter.current`、`sessionStatus` 与所用 slots 已核对源码。插件未包装 `Session.append()`，无需迁移 rc.2 的批量追加重载；未使用新版变更的锚点浮层定位 API。
- CI 覆盖 Ubuntu/Windows × Node 20/24；Node 24 另外从固定提交加载官方纯函数，重放 native/PTC 审查请求并核对策略副本。

## 1.3 DSH 0.2.3-alpha.3 / Go v1.5.0

- Web 从 `uiSession.pendingInteractions` 读取当前待审批对象，不再依赖新版单独注入的 `uiSession.sessionStatus` 服务；旧宿主仍保留会话状态回退。插件使用宿主 React，不另装一份 React。
- 桌面咨询入口继续注册在 `shell.overlay`。`0.2.3-alpha.3` 的 `conversation.composer` 在审批期间显示官方卡片；插件读取当前会话的输入区和卡片边界来摆放入口，缺少定位标记时回退到窗口下部。浏览器回归加载该版本发布的审批客户端，覆盖打开、拖动、缩放、重载和恢复默认位置。
- Node 20 是插件自身的下限；DSH 0.2.3-alpha.3 宿主另要求 `^24.22.3 || >=26.13.1`。
- 新增 alpha.3 审查请求契约及 Go v1.5.0 原生桥接检查；这不等于已在新版 Desktop 或 Android 真机跑过完整审批。Go 的 App 与其 DSH 引擎版本要分开确认。

## 1.4 DSH 0.3.0-rc.1

- 对照 [官方发布](https://github.com/deepseek-ai/deepseek-harness/releases/tag/dsh-v0.3.0-rc.1) 的提交 `bb6cdc38265d7e445b9ae6e18ff025cc918a9b87`。v1.5.0 使用同版 `dsh-app-boot` 检查清单，以官方审批卡验证面板决策只提交一次。
- HTTP 路由声明 `auth: 'required'`。新版宿主传入的第三个参数是已认证的 peer，插件只允许有效的 owner 访问。旧版双参数路由继续调用 `connection.requestRejection`，两种凭据均缺失时拒绝访问。
- PTC 的现场父调用可能是令牌或 `{ token, host }`。需要同一步的分发事件、可见根调用及匹配的父调用、工具和参数，才会组装嵌套工具的咨询材料。审查材料读取会话当前工作目录，只有子代理的直接上级消息属于指令。

## 1.5 DSH 0.3.0-rc.2 与 DeepSeek V4.1 Flash 1214

- CI 使用 [DSH 0.3.0-rc.2](https://github.com/deepseek-ai/deepseek-harness/releases/tag/dsh-v0.3.0-rc.2) 的提交 `3c8592f5417a5cb74e52832ac656260f3a3b58ee` 及同版安装检查器和审批客户端。rc.1 与 rc.2 的自动审查实现相同。
- [DeepSeek 官方模型表](https://api-docs.deepseek.com/zh-cn/quick_start/pricing/)中，1214 版仍使用 `deepseek-flash`。咨询沿用各自的模型、服务商和思考强度。图片能力以宿主返回的 `inputModalities` 为准，按[模型列表事件](https://github.com/deepseek-ai/deepseek-harness/blob/dsh-v0.3.0-rc.2/packages/llm/llm/src/types.ts)刷新。
- 电脑操作的[应用访问与系统输入授权](https://github.com/deepseek-ai/deepseek-harness/blob/dsh-v0.3.0-rc.2/packages/computer-use/cua/src/client/ApplicationApproval.tsx)复用审批卡外观，交互类型为 `question`。咨询台只处理 `kind: 'approval'` 的工具审批。卡片切换后，旧面板不能对新卡作答。
- 在 `0.2.2-rc.2`、`0.2.2-rc.5`、`0.2.3-alpha.3`、`0.2.3-alpha.4`、`0.3.0-alpha.1`、`0.3.0-rc.1`、`0.3.0-rc.2` 回放官方审查请求。CI 固定检查其中的 `0.2.2-rc.2`、`0.2.3-alpha.3` 和 `0.3.0-rc.2`。

## 1.6 DSH 0.3.0-rc.3 和 0.3.0-rc.4

- v1.5.2 在 `dsh.compatibility.dshReleases` 中逐版列出验证结果。[宿主安装检查](https://github.com/deepseek-ai/deepseek-harness/blob/dsh-v0.3.0-rc.4/apps/cli/README.zh.md)使用的 `engines.dsh` 范围已覆盖这两版，无需豁免。
- CI 固定使用 [rc.3 源码](https://github.com/deepseek-ai/deepseek-harness/commit/181d6850adc0aee018af2e4d66def7f42f23e3be) 和 [rc.4 源码](https://github.com/deepseek-ai/deepseek-harness/commit/22a53e17f6b4c38096bfa655da76c46f2f9887b3) 回放原生与嵌套工具的审查请求。浏览器测试分别加载 rc.2、rc.3、rc.4 的安装检查器和对应版本的官方审批卡。
- rc.3 起，[电脑操作授权](https://github.com/deepseek-ai/deepseek-harness/blob/dsh-v0.3.0-rc.4/packages/computer-use/cua/README.zh.md)默认等待 30 秒。应用访问与系统输入仍使用 `question` 通道，咨询台不会回答这些请求或清除其倒计时。可选的 `dsh-approval-timeout` 插件处理普通工具审批，两种计时相互独立。
- rc.4 的 [Bash 工具](https://github.com/deepseek-ai/deepseek-harness/blob/dsh-v0.3.0-rc.4/packages/shell/tool-bash/README.zh.md) 在执行时允许省略 `description`。咨询台按实际调用参数展示命令，保留对应的审查结果和追问上下文。

## 1.7 DSH 0.3.0-rc.5 和 0.4.0-alpha.1

- v1.6.0 在 `engines.dsh` 和 `dsh.compatibility.dsh` 中加入精确版本 `0.4.0-alpha.1`。原有范围已覆盖 rc.5。两版均列入 `dshReleases`，通过官方安装检查，无需兼容性豁免。
- [rc.5 的 PowerShell 工具](https://github.com/deepseek-ai/deepseek-harness/blob/dsh-v0.3.0-rc.5/packages/shell/tool-pwsh/src/index.ts)允许执行时省略 `description`。咨询台保留原始 `command`，按实际参数匹配审查记录。
- 0.4 使用新版 [Cordis 事件参数](https://github.com/deepseek-ai/deepseek-harness/blob/dsh-v0.4.0-alpha.1/docs/upgrade-guide/v0.4.0-alpha.1/cordis-event-options/guide.zh.md)。咨询台在两个监听器上显式设置 `{ prepend: true }`，确保宿主接手审批前已记录工具参数和审批请求。最终决定仍由宿主返回。
- 0.4 支持[单独设置自动审查模型](https://github.com/deepseek-ai/deepseek-harness/blob/dsh-v0.4.0-alpha.1/docs/upgrade-guide/v0.4.0-alpha.1/auxiliary-models/guide.zh.md)。追问复用已匹配请求的服务商、模型和思考强度。重新评估读取会话的当前工作目录，不改动工作区选择。
- CI 回放 [rc.5](https://github.com/deepseek-ai/deepseek-harness/commit/42235f1263a2e7bd2e07617d27f498dcbb77a261) 和 [alpha.1](https://github.com/deepseek-ai/deepseek-harness/commit/e018ed8b99eca2bef24dcd5299146e4e9ab002c4) 的原生和嵌套工具请求。浏览器测试覆盖 0.3.0-rc.2 至 rc.5 和 0.4.0-alpha.1，并用各自的 Cordis 验证审批顺序。

## 1.8 DSH 0.4.0-alpha.2、alpha.3 和 rc.1

- v1.6.1 将 `engines.dsh` 与 `dsh.compatibility.dsh` 的 0.4 范围更新为 `>=0.4.0-alpha.1 <=0.4.0-rc.1`，保留 0.2 和 0.3 的安装范围。CI 按官方 [alpha.2](https://github.com/deepseek-ai/deepseek-harness/commit/22f5e5ba5fe4990824a6d5101e75d752763d9ac0)、[alpha.3](https://github.com/deepseek-ai/deepseek-harness/commit/aea4633933c8dbe57e6f1dec92d368e28f117ce4) 和 [rc.1](https://github.com/deepseek-ai/deepseek-harness/commit/a27af8b2726eccfcbdbffc1c79b5100248bb81bc) 的源码回放原生及 PTC 嵌套调用，核对审查消息与策略。
- 自 alpha.2 起，[子代理可以继承父会话本轮已完成的步骤](https://github.com/deepseek-ai/deepseek-harness/blob/dsh-v0.4.0-rc.1/docs/upgrade-guide/v0.4.0-alpha.2/subagent-fork-step/guide.zh.md)。执行侧保留宿主传入的主请求前缀。面板和追问中单列的说明只取当前会话、当前步骤中请求根调用的那条消息。没有匹配文本就省略。
- 长会话压缩时，带有 `purpose: 'compaction'` 的摘要请求不会替换执行侧的主请求。恢复待审批记录时按审批日志定位步骤，防止后续步骤复用调用编号后串用说明。
- [DSH Go v2.3.3](https://github.com/ccch1mneyyy/dsh-Go/releases/tag/v2.3.3) 的桥接在订阅和推送时检查插件是否仍已加载。测试通过加载器提供实际插件入口，使用原生服务注册两个面板，验证选择和阅读位置独立、回答可同步。

## 1.9 DSH 0.4.0-rc.2

- v1.6.2 在 `engines.dsh`、`dsh.compatibility.dsh` 和版本清单中加入 [rc.2](https://github.com/deepseek-ai/deepseek-harness/releases/tag/dsh-v0.4.0-rc.2)。0.4 范围为 `>=0.4.0-alpha.1 <=0.4.0-rc.2`。CI 固定[官方提交](https://github.com/deepseek-ai/deepseek-harness/commit/29eacede0b60be1d4943f53ab40854d55a207ffd)，回放原生和 PTC 嵌套工具审查。
- Windows 折叠侧栏时，宿主会给新会话按钮留出位置。悬浮入口和弹出菜单按 `[data-windows-menu]` 的实际边界避让。回合结束后，咨询记录仍通过 `conversation.chat.turnTail` 显示，可与宿主分支按钮并用。
- [新文本文件权限](https://github.com/deepseek-ai/deepseek-harness/blob/dsh-v0.4.0-rc.2/docs/upgrade-guide/v0.4.0-rc.2/new-text-file-permissions/guide.zh.md)由宿主管理。插件沿用宿主审批接口，拒绝写入后不会代为创建文件。
- 图片能力按服务商和模型查询。发送前发现目标变化时，面板提示用户确认。已开始的咨询遇到仅含工具调用的回答时，纠正请求沿用原模型和消息前缀。验证使用本地模拟响应。

## 1.10 DSH 0.4.1-alpha.1

- v1.7.0 在两个版本范围中单独加入 `|| 0.4.1-alpha.1`，并在 `dshReleases` 中明确列出该版本。其他未验证的 0.4 版本不在声明内。CI 固定[官方提交](https://github.com/deepseek-ai/deepseek-harness/commit/c66d0951286d8351e85186dc50d660ae2703ba4c)，运行审查请求构造器、判定解析器和转人工流程。
- [Auto 整批审查](https://github.com/deepseek-ai/deepseek-harness/blob/dsh-v0.4.1-alpha.1/docs/upgrade-guide/v0.4.1-alpha.1/auto-review-response-review/guide.zh.md)把同一条回复的顶层调用作为一组。`run_code` 包含内部调用。全安全调用可以免审。任一调用被拒绝时，宿主分别返回 `AUTO_REVIEW_DENIED` 和 `AUTO_REVIEW_STOPPED`。这些结果都不会产生可操作的审批。
- 有人值守且审查失败时，宿主通过第一项发起整批审批。插件核对当前会话的 `assistant/message`、`plugin:auto-review/review` 和 `approval/asked`。只有完整匹配的审批才在 Web 面板显示整批决策按钮。Go 面板只读展示范围，决定仍在原卡完成。
- 审查追问沿用捕获的原始材料和模型，排除压缩请求、纠错重试以及 `verdict` 工具。审查故障没有有效结论，整批审批不走旧版单项重评。普通工具审批仍走单项流程。
- [Cordis 插件状态](https://github.com/deepseek-ai/deepseek-harness/blob/dsh-v0.4.1-alpha.1/docs/upgrade-guide/v0.4.1-alpha.1/cordis-fiber-liveness/guide.zh.md)优先读取 `fiber.isReady`，旧版使用 `FiberState.ACTIVE`。

## 2. DSH 扩展面（必需）

Go 原生部分另通过可选 `ctx.inject(['dshGo'], ...)` 注册 `consult` 面板，无桥接时不注册；详情、安装和本阶段限制见 [DSH Go](DSH-GO.md)。

| 面 | 用途 | 缺失时行为 |
| --- | --- | --- |
| `ctx.on('llm/stream')` | 捕获主对话前缀、auto-review 审查请求前缀 | 仍能登记 pending，但无法向两侧提问（会明确提示“上下文不可用”） |
| `ctx.on('tools/pre-execute')` | 记录待审批调用的参数（工具参数卡片 / 审查材料） | 工具参数与部分审查材料缺失，审查侧可能显示不可用 |
| `ctx.on('approval/request')`（prepend） | 在浏览器应答者之前登记 pending | 咨询台不会出现（没有入口） |
| `ctx.webServer.register({kind:'exact'})` | `/dsh-approval-consult/*` HTTP 路由 | 宿主整体不可用，客户端显示可重试错误 |
| `agent.inject()` | 把执行 AI 问答写入会话 | 问答仍可看，但显示“保存到会话失败”（不静默） |
| `shell.overlay` slot | 胶囊 + 面板入口 | 仅告警；面板不出现（不会崩溃页面） |
| `conversation.chat.turnTail` slot | 对话流末尾「💬 审批咨询记录」入口 | 仅告警；仍可在面板内看线程 |
| `ctx.locale` | 文案注册/绑定 | 回退 key 字符串（英文 key 形式） |
| `ctx.uiSession`（pendingInteractions 或 sessionStatus / adapter.current） | 当前会话与 PendingApproval | 降级为仅 demo 模式渲染 |

## 3. 可选依赖（自动检测，缺了也不报错）

| 插件 | 检测方式 | 已安装 | 未安装 |
| --- | --- | --- | --- |
| `@deepseek-ai/dsh-experimental-auto-review` | cordis registry 里的 plugin runtime name（`experimental-auto-review`） | 审查侧按本次可用材料提供追问 | 只保留「执行 AI」通道，隐藏审查 tab/双问/审查文案，`/ask`(reviewer) 与 `/review` 返回 409 |
| `dsh-approval-timeout` | registry name（`approval-timeout`） | 显示匹配到本次调用的倒计时；暂停此主机所有倒计时需手动确认 | 客户端**一次请求都不发**，不显示任何倒计时内容（无“未安装”提示） |
| `dsh-notify` / `dsh-web-mobile-fix` 等 | 无依赖 | 无影响 | 无影响 |

补充：

- `reviewerMode: auto | on | off` 可强制审查能力；`timeoutAutoPause` 保留配置兼容性；全局暂停接口只接受手动确认。
- 旧版单项策略会在捕获到匹配的真实请求时**自动同步**（`/diag.config.reviewPolicySource = captured`），
  避免 DSH 升级后 `lib/review-policy.txt` 过期；未捕获时使用内置副本。

## 4. 与其它插件冲突面

- **不修改**官方审批卡片 DOM、不接管 `approval/request` 的 `next()` 结果、不改 `req.signal`。
  Go WebView 中仅在咨询面板挂载时监听 document 的 body Escape，并核对可见模态层顺序；其他菜单／审批为顶层时不处理。
- 路由前缀独立（`/dsh-approval-consult/*`），slot id 独立（`approval-consult-*`），
  CSS 只注入一份 `<style data-plugin="dsh-approval-consult">`。
- 与 `dsh-approval-timeout` 的交互仅通过它的公开 HTTP 路由；对它的客户端补丁见 `docs/PATCHES.md`
  （本仓库不包含该插件）。
- 唯一已知耦合：审批等待期间官方 composer 被隐藏（`display:none`），所以入口挂在 `shell.overlay`，
  不依赖 `conversation.input.dock`。

## 5. 数据与隐私

- 会话内容不会写入本插件自己的文件；线程保存在宿主内存（TTL 默认 2h，随进程/审批结束消失）。
- 自定义常用问题写入用户数据目录，优先级：
  `dataDir` 配置 / `DSH_APPROVAL_CONSULT_DATA` > `$DSH_PROFILE_DIR/data/approval-consult` >
  `--profile` 推导的 `<home>/.dsh/profiles/<name>/data/approval-consult` > `<home>/.dsh-approval-consult`。
  这样 npm 安装升级不会覆盖用户配置；旧版写在包内 `data/presets.json` 的配置会自动读取并迁移。
- 执行侧问题发给主对话模型。匹配到官方审查请求时，审查侧问题发给该次审查的模型，两侧可能使用不同的服务商。没有原始请求时，基于审批卡理由的解释和手动重新评估使用会话主模型。重新评估前，Web 和 Go 会显示目标服务商与模型。

## 6. 升级 DSH 后的自检

```bash
npm test          # 单元、安全、生命周期、兼容性、客户端竞态、locale/CSS
npm run check     # 语法检查
# Node >=24.9，传入官方源码目录，例如 dsh-v0.4.1-alpha.1
npm run test:upstream -- /path/to/deepseek-harness
```

然后人工冒烟（5 分钟）：触发一次审批 → 胶囊/面板出现 → 执行 AI 预设问题流式回答 → 审查 tab →
拒绝/允许 → 历史入口可见。若官方审查策略或 approval/request 结构变化，`/diag` 与肉眼看板会暴露。
