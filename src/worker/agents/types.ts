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

export interface AgentRunResult {
  text: string
  ok: boolean
  exitCode?: number | null
  error?: string
}

export interface AgentAdapter {
  readonly id: string
  readonly displayName: string
  readonly capabilities: AgentCapabilities
  detect(): Promise<AgentDetectResult>
  run(task: AgentRunTask, onChunk?: (text: string) => void): Promise<AgentRunResult>
}
