# Changelog

All notable changes to **Feishu Agent Bridge** will be documented in this file.

## [0.1.0] - 2026-12-01

### Added
- Multi-bot Feishu & Lark (`open.feishu.cn` / `open.larksuite.com`) integration via `@larksuiteoapi/node-sdk` `WSClient` long connections.
- Encrypted credential storage via Orca `secrets:own`, masked UI display, secret redaction in logs, and `GET /open-apis/bot/v3/info` connection test with worker-cached avatar data URIs.
- Unified `AgentAdapter` architecture supporting dynamic detection and headless execution of `Claude Code`, `Codex CLI`, `Pi`, and `Gemini CLI` with streaming Feishu card updates, timeouts, and cancellation.
- Per-bot Markdown System Prompt editor with 3 built-in templates (Code Assistant, Daily Standup, On-Call Triage), allowlist/denylist, group `@mention` rules, persistent per-chat sessions, and slash commands (`/help`, `/reset`, `/status`, `/agent`).
- Three-tier safety model (`read-only`, `confirm` via Feishu interactive `card.action.trigger` cards, and `full`) with explicit per-adapter capability/limitation disclosure.
- Bilingual (`zh-CN` / `en`) native Orca panel UI built strictly with `--orca-*` theme tokens, status bar keep-alive indicator, desktop notifications, and unit tests.
