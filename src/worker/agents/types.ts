import type { AgentCapabilities, SafetyMode } from '../../shared/types'

export interface AgentDetectResult {
  available: boolean
  version?: string
  binaryPath?: string
  reason?: string
}

export interface AgentRunTask {
  prompt: string
  systemPrompt?: string
  model?: string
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
 * Where to keep looking for the final reply of a turn that outlived the task
 * timeout. Only populated when the poll loop had already started delivering
 * the prompt into an Orca session.
 */
export interface LateReplyContext {
  orcaSessionId: string
  orcaSurface: 'chat' | 'terminal'
  worktreeId?: string
  agentId: string
  mailSubject?: string
  terminalBaseline: LateReplyTurnSnapshot[]
  lastStreamed: string
}

export interface AgentRunResult {
  text: string
  ok: boolean
  exitCode?: number | null
  error?: string
  lateReply?: LateReplyContext
}

export interface AgentAdapter {
  readonly id: string
  readonly displayName: string
  readonly capabilities: AgentCapabilities
  detect(): Promise<AgentDetectResult>
  run(task: AgentRunTask, onChunk?: (text: string) => void): Promise<AgentRunResult>
}
