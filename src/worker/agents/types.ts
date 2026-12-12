import type { AgentCapabilities, SafetyMode } from '../../shared/types'

export interface AgentDetectResult {
  available: boolean
  version?: string
  binaryPath?: string
  reason?: string
}

export interface AgentProcessStep {
  name: string
  state: string
}

export interface AgentStreamUpdate {
  text: string
  steps: AgentProcessStep[]
  /** Intermediate assistant messages (thinking/process) for the collapsible panel. */
  notes?: string[]
  waitingForInput?: boolean
}

export interface AgentRunTask {
  prompt: string
  systemPrompt?: string
  /** Inject the role/context block once into an already bound session. */
  injectSystemPrompt?: boolean
  model?: string
  /** Orca execution environment ('local' or remote/SSH environment name/id). */
  environment?: string
  /** Exact Orca workspace id (`<repo-id>::<path>` or `folder:<uuid>`). */
  workspaceId?: string
  /** Selector accepted by `orca --worktree` for that exact workspace. */
  workspaceSelector?: string
  /** Workspace display name / path, used only when the CLI cannot resolve the selector. */
  workspaceName?: string
  workspacePath?: string
  cwd?: string
  sessionKey: string
  safetyMode: SafetyMode
  signal: AbortSignal
}

/** Snapshot of an Orca session entry used to locate the timed-out turn later. */
export interface LateReplyTurnSnapshot {
  kind?: string
  role?: string
  text?: string
}

/**
 * Where to keep looking for assistant replies of a turn that outlived the task
 * timeout (`lateReply`), or for follow-up replies after the turn's reply was
 * already delivered (`followUp`). Only populated when the poll loop had already
 * started delivering the prompt into an Orca session.
 */
export interface LateReplyContext {
  orcaSessionId: string
  orcaSurface: 'chat' | 'terminal'
  worktreeId?: string
  agentId: string
  /** Orca execution environment ('local' or remote/SSH environment name/id). */
  environment?: string
  mailSubject?: string
  terminalBaseline: LateReplyTurnSnapshot[]
  lastStreamed: string
}

export interface AgentRunResult {
  text: string
  ok: boolean
  aborted?: boolean
  resolvedAgentId?: string
  resolvedCwd?: string
  steps?: AgentProcessStep[]
  processNotes?: string[]
  exitCode?: number | null
  error?: string
  lateReply?: LateReplyContext
  /** On success: where to watch for follow-up replies (worker/internal mail) after the delivered answer. */
  followUp?: LateReplyContext
}

export interface AgentAdapter {
  readonly id: string
  readonly displayName: string
  readonly capabilities: AgentCapabilities
  detect(): Promise<AgentDetectResult>
  run(
    task: AgentRunTask,
    onChunk?: (text: string, update?: AgentStreamUpdate) => void
  ): Promise<AgentRunResult>
}
