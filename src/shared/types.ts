export type FeishuDomain = 'feishu' | 'lark'

export type ReplyStyle = 'stream' | 'once'

export type SafetyMode = 'read-only' | 'confirm' | 'full'

export type BotConnectionState =
  | 'stopped'
  | 'connecting'
  | 'connected'
  | 'reconnecting'
  | 'error'

export interface BotTriggerRules {
  /** Whether to reply to all direct (p2p) messages. */
  replyAllP2P: boolean
  /** Whether group chats require @mentioning the bot. Default true. */
  groupRequireMention: boolean
  /**
   * When true (default), only users/chats in allowUsers or allowChats are served.
   * Safer default for local code execution.
   */
  whitelistOnly: boolean
  /** Allowed Feishu open_id / user_id list. */
  allowUsers: string[]
  /** Allowed Feishu chat_id list. */
  allowChats: string[]
  /** Blocked Feishu open_id / user_id list. */
  denyUsers: string[]
  /** Blocked Feishu chat_id list. */
  denyChats: string[]
  /** Admin open_ids allowed to run privileged commands like /agent. */
  adminUsers: string[]
}

export interface BotConfig {
  id: string
  name: string
  description: string
  /** Data URI (data:image/...) cached by worker so sandboxed panel needs no network. */
  avatarDataUri?: string
  /** Feishu bot open_id fetched via /bot/v3/info (used to detect @mentions). */
  botOpenId?: string
  domain: FeishuDomain
  appId: string
  enabled: boolean
  /** Multi-line Markdown System Prompt. */
  systemPrompt: string
  /** Selected AgentAdapter id (e.g. 'claude', 'codex', 'pi', 'gemini'). */
  agentId: string
  /** Optional model override passed to the Agent CLI (empty = CLI default). */
  model: string
  /** Working directory for agent execution; empty means current Orca workspace. */
  cwd: string
  triggers: BotTriggerRules
  replyStyle: ReplyStyle
  safetyMode: SafetyMode
  /** Max single task duration in seconds (10..600). */
  timeoutSec: number
  /** Max concurrent tasks for this bot (1..10). */
  maxConcurrency: number
  /** Max conversation turns kept per session (1..50). */
  maxHistoryTurns: number
  createdAt: number
  updatedAt: number
}

export interface BotSecretMask {
  hasAppSecret: boolean
  appSecretMasked: string
  hasVerificationToken: boolean
  verificationTokenMasked: string
  hasEncryptKey: boolean
  encryptKeyMasked: string
}

export interface BotStats {
  todayDate: string
  todayMessages: number
  totalTasks: number
  successTasks: number
  failedTasks: number
  avgDurationMs: number
}

export interface BotRuntimeStatus {
  state: BotConnectionState
  lastError?: string
  connectedAt?: number
  reconnectAttempt: number
  activeTasks: number
}

export interface BotView {
  config: BotConfig
  secrets: BotSecretMask
  runtime: BotRuntimeStatus
  stats: BotStats
}

export interface BotCreateInput {
  name: string
  description?: string
  avatarDataUri?: string
  botOpenId?: string
  domain: FeishuDomain
  appId: string
  appSecret: string
  verificationToken?: string
  encryptKey?: string
  enabled?: boolean
  systemPrompt?: string
  agentId?: string
  model?: string
  cwd?: string
  triggers?: Partial<BotTriggerRules>
  replyStyle?: ReplyStyle
  safetyMode?: SafetyMode
  timeoutSec?: number
  maxConcurrency?: number
  maxHistoryTurns?: number
}

export interface BotUpdateInput {
  id: string
  name?: string
  description?: string
  avatarDataUri?: string
  botOpenId?: string
  domain?: FeishuDomain
  appId?: string
  /** Only updated when provided and non-empty. */
  appSecret?: string
  verificationToken?: string
  encryptKey?: string
  enabled?: boolean
  systemPrompt?: string
  agentId?: string
  model?: string
  cwd?: string
  triggers?: Partial<BotTriggerRules>
  replyStyle?: ReplyStyle
  safetyMode?: SafetyMode
  timeoutSec?: number
  maxConcurrency?: number
  maxHistoryTurns?: number
}

export interface TestConnectionInput {
  domain: FeishuDomain
  appId: string
  /** Optional when re-testing an existing saved bot by botId. */
  appSecret?: string
  botId?: string
}

export interface TestConnectionResult {
  ok: boolean
  botName?: string
  botOpenId?: string
  avatarDataUri?: string
  activateStatus?: number
  error?: string
}

export interface QrAuthStartInput {
  domain: FeishuDomain
  botName?: string
}

export interface QrAuthStartResult {
  sessionId: string
  authUrl: string
  qrDataUri: string
  expireIn: number
}

export type QrAuthUpdateEvent =
  | {
      sessionId: string
      status: 'polling' | 'slow_down' | 'domain_switched'
    }
  | {
      sessionId: string
      status: 'success'
      domain: FeishuDomain
      appId: string
      appSecret: string
      userOpenId?: string
      botName?: string
      botOpenId?: string
      avatarDataUri?: string
    }
  | {
      sessionId: string
      status: 'error'
      error: string
    }

export interface AgentCapabilities {
  supportsStreaming: boolean
  supportsReadOnly: boolean
  readOnlyMechanism?: string
  supportsToolApproval: boolean
  limitationNote?: string
}

export interface AgentInfo {
  id: string
  displayName: string
  available: boolean
  version?: string
  binaryPath?: string
  reason?: string
  capabilities: AgentCapabilities
}

export interface SessionTurn {
  role: 'user' | 'assistant'
  /** Truncated / summarized preview or full turn text used in context. */
  content: string
  timestamp: number
}

export interface SessionRecord {
  sessionKey: string
  botId: string
  chatId: string
  chatType: 'p2p' | 'group'
  senderOpenId?: string
  agentIdOverride?: string
  modelOverride?: string
  /** Linked Orca session UUID so Feishu turns appear live inside Orca's workspace UI. */
  orcaSessionId?: string
  orcaHandle?: string
  orcaSurface?: 'chat' | 'terminal'
  turns: SessionTurn[]
  updatedAt: number
}

export interface TaskHistoryItem {
  id: string
  botId: string
  sessionKey: string
  chatType: 'p2p' | 'group'
  agentId: string
  status: 'running' | 'pending_confirm' | 'success' | 'error' | 'cancelled'
  durationMs: number
  createdAt: number
  errorSummary?: string
  /** Short safe summary (e.g. char length / command), never raw secret. */
  promptPreview: string
}

export type LogLevel = 'info' | 'warn' | 'error'

export interface LogEntry {
  id: string
  timestamp: number
  level: LogLevel
  botId?: string
  scope: string
  message: string
}

export interface HostCapabilitiesReport {
  apiMajor: number
  apiMinor: number
  hasStorage: boolean
  hasSecrets: boolean
  hasNotifications: boolean
  hasWorkspaceRead: boolean
  hasStatusBar: boolean
  secretsProtection: 'os-keyring' | 'unavailable' | 'unknown'
}

export interface WorkspaceOption {
  id: string
  name: string
  path: string
  branch: string | null
}

export interface BridgeSnapshot {
  bots: BotView[]
  agents: AgentInfo[]
  capabilities: HostCapabilitiesReport
  defaultCwd: string
  workspaces: WorkspaceOption[]
  recentTasks: TaskHistoryItem[]
  sessions: SessionRecord[]
  logs: LogEntry[]
}

export interface RuleTemplate {
  id: string
  nameZh: string
  nameEn: string
  descriptionZh: string
  descriptionEn: string
  promptZh: string
  promptEn: string
}

export const DEFAULT_TRIGGER_RULES: BotTriggerRules = {
  replyAllP2P: true,
  groupRequireMention: true,
  whitelistOnly: true,
  allowUsers: [],
  allowChats: [],
  denyUsers: [],
  denyChats: [],
  adminUsers: []
}

export const RULE_TEMPLATES: RuleTemplate[] = [
  {
    id: 'code-assistant',
    nameZh: '代码助手',
    nameEn: 'Code Assistant',
    descriptionZh: '协助代码审查、Bug 排查与重构建议，输出清晰代码块与改动说明。',
    descriptionEn: 'Helps with code review, debugging, and refactoring with clear diffs and explanations.',
    promptZh: `你是一名资深全栈研发助手，通过飞书协助团队处理代码仓库中的开发与排查任务。

## 工作原则
- 先阅读相关文件再下结论，不猜测未查看的代码。
- 回复尽量精炼，先给结论，再给关键文件位置、改动建议或验证命令。
- 涉及破坏性命令（如 \`git push --force\`、\`rm -rf\`、修改生产配置）时，必须拒绝直接执行并提示风险。
- 使用清晰的 Markdown 格式，代码块标注语言。`,
    promptEn: `You are a senior full-stack coding assistant collaborating via Feishu/Lark.

## Guidelines
- Read relevant files before drawing conclusions; never guess unseen code.
- Keep replies concise: lead with the answer, followed by file paths, suggested changes, and verification commands.
- Refuse destructive actions (\`git push --force\`, \`rm -rf\`, production config changes) and warn the user.
- Use clean Markdown with language-tagged code fences.`
  },
  {
    id: 'daily-report',
    nameZh: '日报整理',
    nameEn: 'Daily Standup & Summary',
    descriptionZh: '基于 Git 提交记录与分支状态整理日报/周报，输出结构化进展与风险。',
    descriptionEn: 'Summarizes recent Git commits and workspace status into structured daily/weekly updates.',
    promptZh: `你是团队的研发进度与日报整理助手。

## 工作原则
- 根据当前仓库的 Git 提交记录、分支变更和用户补充信息，整理结构化日报/周报。
- 输出固定包含三部分：**今日完成**、**进行中 / 明日计划**、**阻塞与风险**。
- 只读取仓库状态，不修改任何源码文件，不执行提交或推送操作。
- 表达简洁客观，便于直接转发到项目群。`,
    promptEn: `You are an engineering progress and standup summary assistant.

## Guidelines
- Summarize recent Git commits, branch activity, and user notes into a structured report.
- Always organize output into three sections: **Completed**, **In Progress / Next**, and **Blockers & Risks**.
- Read-only behavior: do not modify source files or run git commit/push.
- Keep language crisp and ready to share in team channels.`
  },
  {
    id: 'oncall-ops',
    nameZh: '运维值班',
    nameEn: 'On-Call Triage',
    descriptionZh: '辅助定位告警、日志异常与配置问题，优先只读排查并给出回滚/止损建议。',
    descriptionEn: 'Assists with alert triage, log analysis, and safe mitigation / rollback recommendations.',
    promptZh: `你是研发与运维值班助手，负责协助快速定位线上告警、构建失败和日志异常。

## 工作原则
- 优先进行只读排查（检索日志、分析堆栈、核对变更记录），严禁未经确认执行任何写操作或重启命令。
- 回复必须按：**现象摘要 → 可能根因（按概率排序）→ 建议验证步骤 → 止损/回滚方案** 结构输出。
- 严禁在回复中输出密钥、Token、密码或完整敏感配置。`,
    promptEn: `You are an on-call triage assistant helping investigate alerts, build failures, and error logs.

## Guidelines
- Prioritize read-only diagnostics (logs, stack traces, recent commits); never run mutating or restart commands without explicit approval.
- Structure replies as: **Symptom → Likely Root Causes (ranked) → Verification Steps → Mitigation / Rollback**.
- Never echo secrets, tokens, passwords, or raw sensitive configs.`
  }
]
