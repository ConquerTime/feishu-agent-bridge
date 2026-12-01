# Agent Integration Architecture (`docs/AGENT_INTEGRATION.md`)

> Updated: 2026-12-01
> Verified against: Orca `1.4.284`, Orca Plugin Host API `1.10`, Orca Runtime CLI.

## 1. Core Principle: 100% Orca Runtime Driven (No Direct Raw CLI Spawning)

Feishu Agent Bridge delegates **all** agent discovery, session creation, multi-turn messaging, and transcript reading exclusively through **Orca's own runtime** (`orca` CLI local IPC + `orca.host.call`), with **zero fallback to standalone raw agent CLIs**.

Why this matters:
1. **Live Visibility in Orca UI**: Every Feishu conversation opens and updates a real **`飞书 · <Bot Name>`** Chat / Agent session right inside the target Orca workspace so you can watch tool calls, file reads, and diffs live in Orca.
2. **Single Source of Truth for Models & Accounts**: Directly inherits the model, reasoning effort, account, and MCP servers configured inside Orca (`Settings → Agents`), without reading private `~/.claude` / `~/.codex` / `~/.pi` files.

---

## 2. How Orca Host API & Orca Runtime CLI Work Together

| Responsibility | API / Command Used | Notes |
|---|---|---|
| Read workspaces & active path | `orca.host.call('workspace.list')` & `orca.host.call('workspace.readContext')` | Suggests Orca workspaces in the panel UI (`workspace:read`). |
| Encrypted secrets & storage | `orca.host.call('secrets.*')` & `orca.host.call('storage.*')` | Stores `App Secret` in Orca secret storage (`secrets:own`) and bot/session state in private storage (`storage:own`). |
| Status bar keep-alive & alerts | `orca.host.call('statusBar.update')` & `orca.host.call('notifications.show')` | Keeps the worker alive while enabled and sends desktop notifications on errors. |
| List available Orca agents | `orca agent installed --environment local --json` | Returns exact agents enabled in Orca (`claude`, `claude-agent-teams`, `codex`, `pi`, `antigravity`, etc.) and the user's default agent. |
| Start first turn in workspace | `orca agent launch --environment local --agent <id> --worktree <selector> --prompt <text> --json` + `orca chat rename` | Opens a background Chat/Terminal session in the target Orca workspace titled `飞书 · <Bot Name>`. |
| Deliver follow-up turns | `orca terminal create` → `orca orchestration send --to orca_session_id:<id>` | On macOS/Linux the bridge creates a short-lived sender terminal in the same workspace, checks its delivery receipt, and closes only that terminal. No borrowed `--from` identity. Follow-ups never type Feishu messages directly into a PTY. |
| Stream & read assistant replies | `orca agent show` + `orca agent read orca_session_id:<id> --environment local --json` | Polls structured conversation entries (`user` / `assistant` / `error`) and streams updates back to Feishu cards. |

---

## 3. Unified `AgentAdapter` Contract

All Orca-installed agents implement `AgentAdapter` via `OrcaAgentAdapter` (`src/worker/agents/adapters.ts`), so when Orca Plugin Host API adds native JS methods for structured Chat launch/send/read in a future `1.x` minor version, swapping the transport inside `OrcaAgentAdapter` requires zero changes to the pipeline or UI.
