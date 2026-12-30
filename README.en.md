# dsh-approval-consult

[![ci](https://github.com/0tests/dsh-approval-consult/actions/workflows/ci.yml/badge.svg)](https://github.com/0tests/dsh-approval-consult/actions/workflows/ci.yml)
[![license: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![npm](https://img.shields.io/npm/v/dsh-approval-consult.svg)](https://www.npmjs.com/package/dsh-approval-consult)
[![Tested on DSH Web 0.4.1-alpha.1](https://img.shields.io/badge/DSH%20Web-0.4.1--alpha.1-315ec3.svg)](https://github.com/0tests/dsh-approval-consult/blob/v1.7.0/docs/COMPATIBILITY.md)
[![Tested on DSH Web 0.4.0-rc.2](https://img.shields.io/badge/DSH%20Web-0.4.0--rc.2-246293.svg)](https://github.com/0tests/dsh-approval-consult/blob/v1.7.0/docs/COMPATIBILITY.md)
[![Tested on DSH Web 0.3.0-rc.5](https://img.shields.io/badge/DSH%20Web-0.3.0--rc.5-16803c.svg)](https://github.com/0tests/dsh-approval-consult/blob/v1.7.0/docs/COMPATIBILITY.md)

> **English** · [中文主 README](README.md)

An approval-consultation panel plugin for [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness) (DSH Web).
While a tool call is waiting for your approval, it lets you **ask the executing AI and the
auto-review AI independently** — two isolated channels, free-form Q&A plus common preset
questions, without leaving the approval card.

**v1.7.0 has been tested on DSH Web 0.4.1-alpha.1, 0.4.0-rc.2 and 0.3.0-rc.5.** It retains [earlier 0.4, 0.3 and 0.2 support](https://github.com/0tests/dsh-approval-consult/blob/v1.7.0/docs/COMPATIBILITY.md). Restart `dsh web` after upgrading. Existing settings carry over.

**[Auto mode in DSH 0.4.1-alpha.1](https://github.com/deepseek-ai/deepseek-harness/blob/dsh-v0.4.1-alpha.1/docs/upgrade-guide/v0.4.1-alpha.1/auto-review-response-review/guide.md) reviews all calls in a response together.** If the review fails and DSH asks you to decide, check the list of calls and argument previews. One decision applies to the entire list. If the reviewer denies any call, DSH stops all of them without asking for a manual decision.

On Windows the floating button stays clear of the menu when the sidebar collapses. If the model or provider changes while the panel checks image support, it keeps your draft and asks you to confirm before trying again. An automatic retry after a tool-only reply uses the original model and prompt.

When a subagent inherits the parent conversation, the panel shows only the explanation attached to the current tool call. Restored approvals keep their original explanation even if a later step reuses the call ID.

If you selected a separate review model, follow-ups use the original review request and model. A failed review has no verdict to copy. Without the original request, a batch supports executor questions only. If the list cannot be verified, check the native DSH card before deciding.

[DeepSeek V4.1 Flash 1214](https://api-docs.deepseek.com/quick_start/pricing/) still uses `deepseek-flash`. The panel refreshes image support for each channel when the provider updates its model catalog.

On DSH Go with the local engine, open **+ → Consult** in the chat composer, ask about a pending approval, then return to its card to decide. [Installation, supported hosts and verification](docs/DSH-GO.md)

![Approval consultation panel](docs/assets/panel-desktop.png)

## Why

Approval cards usually give you a one-line reason and a 60s window. The AI that proposed the call
and the AI that reviewed it have different views of the risk, but you can only read their stderr-like
notes or reject blindly. This plugin adds a consultation panel on top of the approval flow:

- **Ask the executor AI** — reuses the exact captured prefix of your main conversation request, so
  provider prompt cache mostly hits; answers include full task context.
- **Ask the reviewer AI** about the original material. The answer enters the main chat only when you relay it. For ordinary single-tool approvals with enough evidence, you can request a separate assessment from the session's primary model. This option is disabled for response-wide approvals.
- **双问 (ask both)** — send one question to both sides, each answer stays in its own tab.
- Executor Q&A is written back into the session as a labeled `approval-consult` context record
  (visible in the history panel; official Chat hides plain context rows).
- Decide “Allow once / Reject” right inside the panel — same action as the official card.

## Features

- During approval, click **Questions?** above the conversation composer to open the consultation. To move the button, right-click it, press and hold on a touchscreen, or focus it and press the Menu key or Shift+F10. Choose **Move**, drag the handle anywhere in the window or use the arrow keys, then select **Done**. The client remembers the position across reloads and zoom changes. **Reset position** in move mode returns it to the composer.
- Desktop drawer and mobile bottom sheet, keyboard accessible,
  light/dark/custom-wallpaper theme safe.
- Streaming Markdown answers, token/cache usage, stop & retry, follow-up questions, relay reviewer
  answers to the executor (pending approvals only).
- **Graceful degradation**: no auto-review plugin → executor-only UI; no `dsh-approval-timeout` plugin
  → no countdown probing or controls. The host detects these optional plugins; `reviewerMode` can override reviewer availability.
- **Custom common questions**: edit inside the panel (add/delete/reorder/reset), persisted to
  `~/.dsh-approval-consult/presets.json` (or the profile data dir when DSH runs with `--profile`;
  override with the `dataDir` config or `$DSH_APPROVAL_CONSULT_DATA`).
- Read-only consultation history chip at the end of the chat turn (turnTail slot).
- **Copy review opinion**: one click copies the review verdict/risk/tool/reason as plain text you can
  paste into the chat for the executing AI. Purely local — no extra request; hidden when no auto-review
  plugin is installed.
- Survives plugin hot-reload: pending/thread state is kept in-process; approvals lost from memory can
  be rebuilt from the session log.

## Install

The plugin requires Node `>=20`. DSH 0.4.1-alpha.1, 0.4.0-rc.2 and 0.3.0-rc.5 require Node `^24.22.3 || >=26.13.1`.
Install the [npm package](https://www.npmjs.com/package/dsh-approval-consult) into the Web profile and restart `dsh web`.

```bash
dsh plugin --profile web add dsh-approval-consult@latest
```

pnpm 11 defaults to a [24-hour waiting period](https://pnpm.io/settings/dependency-resolution#minimumreleaseage), so `@latest` may temporarily select an older version.
If DSH reports an incompatible version, retry once the new release is 24 hours old, or review the release notes and replace `@latest` with an exact version such as `@1.7.0`. pnpm may record an exception to the waiting period for that version.

Or install the release tarball:

1. Download `dsh-approval-consult-1.7.0.tgz` from
   [GitHub Releases](https://github.com/0tests/dsh-approval-consult/releases/tag/v1.7.0).
2. Open DSH Web → **Plugins** → **Add plugin** → **Install third-party plugin** and point it at the
   tarball's absolute path (or the download URL directly).
3. Enable it and restart `dsh web` once.

Alternatively clone the repository and install its directory, or use `plugin_manager.install_bundle`.

> `devWatch` and `devTools` default to **false** in this package. Local development can override them
> in the profile `cordis.patch.yml` (`- id: approval-consult` → `devWatch: true, devTools: true`).

## Configuration

`cordis.patch.yml` → `approval-consult.config`:

| key | default | description |
| --- | --- | --- |
| `devWatch` | `false` | hot-reload host implementation when files change |
| `devTools` | `false` | enable `/debug/*` diagnostic routes (never in production) |
| `maxQuestionChars` | `2000` | max question length |
| `maxConcurrentJobs` | `3` | concurrent side-call answers per approval |
| `executorMaxTokens` / `reviewerMaxTokens` | `4000` / `2400` | answer budgets (clamped to ≥3000/≥1800) |
| `threadTtlMs` | `7200000` | in-memory thread retention |
| `timeoutAutoPause` | `on-send` | accepts `on-send` / `on-open` / `off`; a global-only cancellation API requires explicit confirmation |
| `reviewerMode` | `auto` | reviewer capability: `auto` (detect plugin) / `on` / `off` |
| `presets` | builtin | deployment default common questions (user edits in panel take precedence) |

## Compatibility

The panel handles tool approvals. Computer Use asks about application access and system input through
the host's question channel. Decide on the official card. The panel never answers or stores these grants.

See [docs/COMPATIBILITY.md](docs/COMPATIBILITY.md) for the full matrix (DSH surface, optional plugins,
browser fallbacks, data & privacy). Highlights:

- **Web and DSH Desktop**: the desktop app runs the same DSH web application (same `ctx.webServer`, same
  frontend, same `window.__ModuleLoader__` client protocol, same slots) behind the `dsh-app://app` custom
  protocol, which proxies everything else to the local host server. No code change is needed — the plugin
  just has to be installed into the `desktop` profile, which is the only profile the desktop app boots.
  See [docs/DESKTOP.md](docs/DESKTOP.md).
- Optional deps: `@deepseek-ai/dsh-experimental-auto-review` (reviewer channel),
  `dsh-approval-timeout` (countdown integration). Missing either degrades cleanly.
- `shell.overlay` and `conversation.chat.turnTail` slots are required/optional respectively; missing
  slots only log a warning, never break the page.
- No official approval card DOM takeover, no global keyboard interception, no reads of other plugins' DOM.

## Development

```bash
npm run check   # syntax
npm test        # unit, security, lifecycle, compatibility, client races, locale and CSS
# Node >=24.9, with a supported DSH checkout such as dsh-v0.4.1-alpha.1
npm run test:upstream -- /path/to/deepseek-harness
```

The plugin has no build step: `lib/` is shipped as-is (ESM host + browser client bundle).
Design docs live in `docs/` (contract, verification, dogfooding, compatibility, publishing checklist).

## License

MIT. Third-party attributions in [NOTICE.md](NOTICE.md). The optional `review-policy.txt` is extracted
from the MIT-licensed DSH auto-review package for legacy single-call assessments.

## Status

We tested the packaged plugin in isolated DSH Web profiles on 0.4.1-alpha.1, 0.4.0-rc.2 and 0.3.0-rc.5 with local
model stubs. Both channels answered, the reviewer reply reached the main conversation on request,
and rejecting the approval delivered the expected context on the next turn. Current DSH routes require
an authenticated owner. Older Web servers continue to use `connection.requestRejection`.

Computer Use asks for app access and system input on its own cards. In rc.3 and rc.4 these requests time out after 30 seconds by default. The consultation panel leaves the decision and timer to DSH.

See [CHANGELOG.md](CHANGELOG.md) and [docs/PUBLISHING.md](docs/PUBLISHING.md).
