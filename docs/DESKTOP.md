# 在 DSH Desktop 中安装审批咨询台

Desktop 使用独立的 `desktop` profile。在 `web` profile 中安装的插件不会自动出现在桌面应用。

1. 启动一次 DeepSeek Harness Desktop，等它完成初始化后完全退出。使用与桌面应用相同的用户和 DSH 数据目录。
2. 在终端运行以下命令。若已下载 [Release 附件](https://github.com/0tests/dsh-approval-consult/releases/tag/v1.5.1)，也可将包名替换为本地 `.tgz` 的绝对路径。

   ```sh
   dsh plugin --profile desktop add dsh-approval-consult@1.5.1
   ```

3. 重新启动 Desktop，在插件列表确认已启用「审批咨询台」。

## 检查安装

有工具等待审批时，点击官方审批卡附近的「审批有疑问？」。打开面板或阅读内容不会提交审批。咨询结束后可返回原卡，也可以在面板中选择「允许一次」或「拒绝」。

若看不到入口，先确认当前会话仍在等待审批，并检查安装的 profile。若只缺少审查 AI，请检查宿主是否已启用自动审查并提供了该次审批的材料。

v1.5.1 已用 Chromium 和 DSH 0.3.0-rc.2 的官方审批卡检查桌面布局与决策，并在 DSH Web 跑通双通道咨询。本轮没有在 Electron 应用内单独验收。[上游 CLI 的 Desktop 配置要求](https://github.com/deepseek-ai/deepseek-harness/blob/dsh-v0.3.0-rc.2/apps/cli/src/plugin.ts)
