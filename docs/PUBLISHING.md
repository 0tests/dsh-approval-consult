# 发布前检查清单（PUBLISHING）

> 目标：把 `dsh-approval-consult` 作为独立、通用、可维护的开源 DSH 插件发布（npm + GitHub）。
> 当前版本见 [GitHub Releases](https://github.com/0tests/dsh-approval-consult/releases) 和 [npm](https://www.npmjs.com/package/dsh-approval-consult)。发布流程见文末。

## 已完成（2026-11-01）

- [x] 安全默认值：`devWatch: false`、`devTools: false`（排障接口默认关闭；本地开发用 profile patch 覆盖）
- [x] `package.json` 发布元数据：去掉 `private`、license MIT、engines、exports、files、scripts（`test`/`check`）、keywords
- [x] `LICENSE`（MIT）、`NOTICE.md`（DSH / auto-review 的 MIT 归属与策略文本来源）
- [x] `.gitignore`（`node_modules/`、`data/`、日志、本地截图）
- [x] 测试：`tests/unit.mjs`（25 项）+ `tests/locale-parity.mjs`（186 key zh/en 对齐）
- [x] CI：`.github/workflows/ci.yml`（Ubuntu + Windows，Node 20）
- [x] `docs/COMPATIBILITY.md`（环境矩阵、必需/可选扩展面、缺插件降级、隐私）
- [x] 用户数据改为与包目录无关（默认 `~/.dsh-approval-consult`；`--profile` 时用 profile 数据目录；
      支持 `dataDir` 配置 / `DSH_APPROVAL_CONSULT_DATA`；旧包内文件自动迁移），npm 升级不丢配置
- [x] 运行时自动同步官方审查策略（避免 DSH 升级后内置 policy 过期）
- [x] 槽位缺失时降级（只告警，不拖垮页面）
- [x] `CHANGELOG.md` 1.0.0
- [x] `README.en.md` 英文简版 + `docs/assets/` 截图（相对路径）

## 发布前还需要

- [x] **本地 git 仓库**：`git init -b main` + 首提交 `6715bf6`（35 个文件，`data/`/截图/日志已忽略）；
      后续提交 `d967190`（发布准备）、`6a09853`（仓库元数据）。
- [x] **GitHub 身份已确认**：本机 SSH key `0tests@github` 认证成功 → GitHub 账号 **`0tests`**
      （已有公开仓库 `0tests/dsh-balance-pet`，本插件沿用同一组织/命名风格）。
- [x] **remote 已配置**：`origin = git@github.com:0tests/dsh-approval-consult.git`（SSH，走 `ssh.github.com:443`）。
      `package.json` 已写入 `repository`/`homepage`/`bugs` 指向该地址。
- [x] **远程仓库已创建并推送**：<https://github.com/0tests/dsh-approval-consult>（public，
      2026-11-01 `gh repo create` + `git push -u origin main`，首发 8 个提交，`main` 为默认分支；
      topics：`deepseek-harness` `dsh-plugin` `ai-approval` `cordis` `approval-workflow` `human-in-the-loop`）。
- [x] **CI 在 GitHub 上首个 run 通过**：`ci` workflow（ubuntu-latest + windows-latest / Node 20，
      `npm run check` + `npm test`），run 26s，`success`。README 顶部已加 CI 与许可证徽章。
- [x] **提交者身份匿名化**：仓库内提交使用 `dsh-approval-consult <noreply@users.noreply.github.com>`，
      未使用本机 `Administrator@ZEROTESTS-PC`。
- [x] **README 双语**：`README.md`（中文，主）+ `README.en.md`（英文简版）；截图改用相对路径。
- [x] **npm 包名**：`dsh-approval-consult` 目前 **404（可用）**（2026-11-01 用 `cmd /c npm view` 确认）。
- [x] **版本**：v1.1.0（2026-11-03；含图文上传、复制意见、流式恢复、工具调用重试）。
- [x] **npm 发布**：`dsh-approval-consult@1.1.0`（2026-11-03，13 文件 / 451 KB 解包；`latest` 标签）。
      首次发布走的是 npm 新的 staged publish 流程：注册表先出现 `0.0.0-stage` 占位，随后 `1.1.0` 生效。
- [x] **发布 dry-run**：`npm pack --dry-run` 通过（13 个文件、包体 104.7 kB；含 `lib/`、`locale/`、`icon.svg`、
      `cordis.patch.yml`、LICENSE/NOTICE/README，不含 `docs/assets` 与本地文件）。
- [ ] **安装即用验证**：
      在一个干净 profile（`dsh` 新 profile）里 `install_bundle` 安装本包，不依赖任何本地开发文件；
      验证无 `auto-review`、无 `approval-timeout`、无网络时分别的降级行为。
- [ ] **真实浏览器矩阵**：Chrome / Edge / Firefox（Firefox 的 Popover 支持情况需验证；
      若不支持会退化为 fixed 层）、亮色主题、iPhone 真机键盘。
- [x] **License 合规复查**：`lib/review-policy.txt` 的 MIT 归属已在 NOTICE 写明，发行包内附 LICENSE + NOTICE。
- [x] **安全审查**：`data/`、日志、本机绝对路径已从公开文档清理（2026-11-01 全仓扫描无残留）；
      `/debug/*` 默认关闭，HTTP 路由全部经宿主鉴权。
- [x] **文档**：`VERIFICATION.md` / `DOGFOOD.md` / `PATCHES.md` / `UI-NOTES.md` 中的个人绝对路径
      已替换为 `<workspace>` / `<DSH_HOME>` / `<user-home>` 占位（保留证据可读性）。
- [x] **社区文件**：`CONTRIBUTING.md`、`SECURITY.md`（私有漏洞报告）；Issue/PR 模板暂不需要。
- [x] **README 截图**：全部改为**面板本体**截图（裁掉宿主界面与壁纸，演示数据，
      `docs/assets` 合计约 416 KB），避免泄露真实会话内容。

## 不在 1.0 范围（后续版本）

- 面板内上传附件/图片（见 `docs/BACKLOG.md` 4.5；依赖模型多模态能力，需要先探测 provider 支持）。
- advisory 自动评估开关（manual / on-open / background）。
- “决定附言”（拒绝/允许时附一句原因给执行 AI）。
- 真机 iPhone 键盘 / safe-area 回归、Firefox 兼容。

## 发布记录

| 版本 | 日期 | GitHub Release | 附件 | 备注 |
| --- | --- | --- | --- | --- |
| v1.0.0 | 2026-11-01 | `v1.0.0` | `dsh-approval-consult-1.0.0.tgz`（104,995 B） | 首个公开版本 |
| v1.1.0 | 2026-11-03 | `v1.1.0`（`e3a5799`） | `dsh-approval-consult-1.1.0.tgz`（121,159 B） | 图文上传 / 复制意见 / 流式恢复 / 工具调用重试；npm 已发布 |
| v1.1.1 | 2026-11-03 | `v1.1.1` | `dsh-approval-consult-1.1.1.tgz` | 修复面板刷新后图片缩略图消失（客户端） |
| v1.1.2 | 2026-11-03 | `v1.1.2` | `dsh-approval-consult-1.1.2.tgz` | 安全修复：审查记录关联、并发上限、重新评估去重、附件超额先拒 |
| v1.1.3 | 2026-11-04 | `v1.1.3` | `dsh-approval-consult-1.1.3.tgz` | 复查修复：理由不得覆盖参数冲突、重试独立缓冲、上传跨审批结束边界 |
| v1.1.4 | 2026-11-04 | `v1.1.4` | `dsh-approval-consult-1.1.4.tgz` | 重建记录同步审批结果并统一结束清理 |
| v1.1.5 | 2026-11-04 | `v1.1.5` | `dsh-approval-consult-1.1.5.tgz` | 重建审批生命周期闭环 + 13 项 lifecycle 回归 |
| v1.2.0 | 2026-11-05 | `v1.2.0` | `dsh-approval-consult-1.2.0.tgz` | 适配 DSH 0.2.2-rc.1 + 独立审计 P2/P3 加固（安全回归 15 项） |
| v1.1.5 | 2026-11-04 | `v1.1.5` | `dsh-approval-consult-1.1.5.tgz` | 重建审批生命周期闭环：附件读/传、模型提交、poll 与每秒后台同步 + 13 项回归 |

## 通过 GitHub Actions 发包（npm Trusted Publishing）

1. npm 包的 Settings → Trusted publishing 添加 GitHub Actions：组织或用户 `0tests`、仓库 `dsh-approval-consult`、工作流文件名 `publish.yml`、Environment 留空（当前发布任务未声明 environment）。启用直接发布 `npm publish`；只有 staged publish 权限不会让现有工作流成功。不配置长期 token。
2. 更新 `package.json` 的版本和 CHANGELOG，用 `npm pack --ignore-scripts --dry-run` 检查清单，合入 main 并等待 CI 全绿。
3. 在已通过 CI 的 main 提交创建正式 GitHub Release（例如 tag `v1.5.0`，必须与包版本一致）。发布事件自动触发校验、测试、打包，再由独立任务用 OIDC 发布归档。预发布 Release 不会推送 npm。
4. 验证 Actions 发包任务成功，且 `npm view dsh-approval-consult@1.5.0 version dist.integrity --json` 与 `npm view dsh-approval-consult dist-tags --json` 返回预期版本。下载工作流产物 `npm-package/package.tgz`，校验 SHA-512 后改名为 `dsh-approval-consult-1.5.0.tgz`，上传到同一 Release。App 市场的索引进度需单独确认。

**手动运行也会发布到 npm。** 只有在确认自动发布未成功且 npm 尚无该版本时，才从 main 手动运行 `Publish to npm`，填写已发布的正式 Release 标签 `release_tag`。

[官方 npm Trusted Publishing 说明](https://docs.npmjs.com/trusted-publishers/)
