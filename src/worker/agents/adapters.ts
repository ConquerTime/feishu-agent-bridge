import type { AgentCapabilities, AgentInfo, FeishuChatType } from '../../shared/types'
import {
  listOrcaInstalledAgents,
  resolveOrcaBinary,
  runViaOrcaWorkspaceSession,
  type OrcaSessionBinding
} from './orcaSessionRunner'
import { probeVersion } from './cliRunner'
import type { AgentAdapter, AgentDetectResult, AgentRunResult, AgentRunTask } from './types'

export interface OrcaRunContext {
  botName: string
  chatType?: FeishuChatType
  threadId?: string
  existingBinding?: OrcaSessionBinding
  onBinding: (binding: OrcaSessionBinding) => Promise<void>
}

export class OrcaAgentAdapter implements AgentAdapter {
  readonly id: string
  readonly displayName: string
  readonly capabilities: AgentCapabilities = {
    supportsStreaming: true,
    supportsReadOnly: false,
    supportsToolApproval: false,
    limitationNote:
      'Executes directly inside an Orca Workspace Chat/Session, inheriting your Orca model, account, and MCP settings.'
  }

  constructor(id: string, displayName: string) {
    this.id = id
    this.displayName = displayName
  }

  async detect(): Promise<AgentDetectResult> {
    const orcaBin = await resolveOrcaBinary()
    if (!orcaBin) {
      return { available: false, reason: 'Orca CLI not found on host' }
    }
    const installed = await listOrcaInstalledAgents()
    const match = installed?.find((a) => a.id === this.id)
    if (!match) {
      return { available: false, reason: 'Not enabled in Orca Settings → Agents' }
    }
    return { available: true, binaryPath: orcaBin }
  }

  async run(
    task: AgentRunTask & { orcaContext?: OrcaRunContext },
    onChunk?: (text: string) => void
  ): Promise<AgentRunResult> {
    const res = await runViaOrcaWorkspaceSession({
      agentId: this.id,
      botName: task.orcaContext?.botName ?? 'Feishu',
      chatType: task.orcaContext?.chatType,
      threadId: task.orcaContext?.threadId,
      cwd: task.cwd,
      userPrompt: task.prompt,
      systemPrompt: task.systemPrompt,
      model: task.model,
      safetyMode: task.safetyMode,
      existingBinding: task.orcaContext?.existingBinding,
      signal: task.signal,
      onBinding: task.orcaContext?.onBinding ?? (async () => undefined),
      onChunk
    })

    if (!res.handledByOrca || !res.result) {
      return {
        ok: false,
        text: '',
        error:
          'Target directory is not an active Orca workspace. Please select an Orca workspace in "Agent & Triggers" (or leave Working Directory empty to use the active Orca workspace).'
      }
    }
    return res.result
  }
}

export class AgentRegistry {
  private readonly adapters = new Map<string, OrcaAgentAdapter>()
  private cachedInfo: AgentInfo[] = []
  private defaultAgentId = ''

  async detectAll(): Promise<AgentInfo[]> {
    const orcaBin = await resolveOrcaBinary()
    if (!orcaBin) {
      this.cachedInfo = []
      return []
    }

    const orcaVersion = await probeVersion(orcaBin)
    const installed = await listOrcaInstalledAgents()
    if (!installed || installed.length === 0) {
      this.cachedInfo = []
      return []
    }

    this.adapters.clear()
    const results: AgentInfo[] = []

    for (const item of installed) {
      if (item.default) {
        this.defaultAgentId = item.id
      }
      const adapter = new OrcaAgentAdapter(item.id, item.name)
      this.adapters.set(item.id, adapter)
      results.push({
        id: item.id,
        displayName: item.name,
        available: true,
        ...(orcaVersion ? { version: `Orca · ${orcaVersion}` } : {}),
        binaryPath: orcaBin,
        capabilities: adapter.capabilities
      })
    }

    if (!this.defaultAgentId && results[0]) {
      this.defaultAgentId = results[0].id
    }

    this.cachedInfo = results
    return results
  }

  listCached(): AgentInfo[] {
    return [...this.cachedInfo]
  }

  getAdapter(id: string): OrcaAgentAdapter | undefined {
    return this.adapters.get(id)
  }

  getDefaultAvailableId(): string {
    if (this.defaultAgentId && this.adapters.has(this.defaultAgentId)) {
      return this.defaultAgentId
    }
    return this.cachedInfo[0]?.id ?? ''
  }
}
