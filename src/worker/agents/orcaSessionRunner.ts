import { randomUUID } from 'node:crypto'
import { deliverChatMail } from './orcaChatRelay'
import type { FeishuChatType, SafetyMode } from '../../shared/types'
import { findBinary, spawnCli } from './cliRunner'
import type { AgentRunResult, LateReplyContext, LateReplyTurnSnapshot } from './types'

export interface OrcaInstalledAgent {
  id: string
  name: string
  default: boolean
}

export interface OrcaSessionBinding {
  orcaSessionId: string
  orcaHandle: string
  orcaSurface: 'chat' | 'terminal'
}

interface OrcaCliEnvelope<T = unknown> {
  ok?: boolean
  result?: T
  error?: { code?: string; message?: string }
}

interface OrcaReadEntry {
  kind?: 'message' | 'error' | string
  role?: 'user' | 'assistant' | string
  text?: string
}

interface OrcaReadResult {
  orcaSessionId?: string
  kind?: 'chat' | 'terminal'
  entries?: OrcaReadEntry[]
  state?: 'working' | 'blocked' | 'waiting' | 'done' | string
}

interface OrcaShowPlace {
  orcaSessionId?: string
  kind?: 'chat' | 'terminal'
  agent?: string
  state?: 'working' | 'blocked' | 'waiting' | 'done' | string
  paneKey?: string
  title?: string
  worktreeId?: string
  lastAssistantMessage?: string
  updatedAt?: number
}

interface OrcaShowResult {
  orcaSessionId?: string
  kind?: 'chat' | 'terminal'
  places?: OrcaShowPlace[]
}

function sleep(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve) => {
    if (signal?.aborted) {
      resolve()
      return
    }
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort)
      resolve()
    }, ms)
    const onAbort = () => {
      clearTimeout(timer)
      resolve()
    }
    signal?.addEventListener('abort', onAbort, { once: true })
  })
}

export async function resolveOrcaBinary(): Promise<string | null> {
  const fromEnv = process.env.ORCA_CLI_COMMAND?.trim()
  if (fromEnv) {
    const found = await findBinary(fromEnv)
    if (found) return found
  }
  return findBinary('orca')
}

async function runOrcaJson<T>(
  orcaBin: string,
  args: string[],
  signal: AbortSignal,
  cwd?: string
): Promise<OrcaCliEnvelope<T>> {
  const res = await spawnCli({
    binaryPath: orcaBin,
    args: [...args, '--json'],
    cwd,
    signal
  })
  const raw = res.stdout.trim()
  if (!raw) {
    return {
      ok: false,
      error: { message: res.stderr.trim() || `orca ${args[0]} exited with ${res.exitCode}` }
    }
  }
  try {
    return JSON.parse(raw) as OrcaCliEnvelope<T>
  } catch {
    return {
      ok: false,
      error: { message: res.stderr.trim() || raw.slice(0, 300) }
    }
  }
}

export async function listOrcaInstalledAgents(): Promise<OrcaInstalledAgent[] | null> {
  const orcaBin = await resolveOrcaBinary()
  if (!orcaBin) return null
  const ctrl = new AbortController()
  const timer = setTimeout(() => ctrl.abort(), 6000)
  try {
    const env = await runOrcaJson<{ agents?: OrcaInstalledAgent[] }>(
      orcaBin,
      ['agent', 'installed', '--environment', 'local'],
      ctrl.signal
    )
    if (!env.ok || !Array.isArray(env.result?.agents)) return null
    return env.result.agents
  } catch {
    return null
  } finally {
    clearTimeout(timer)
  }
}

interface OrcaWorktreeRow {
  worktreeId?: string
  path?: string
  isActive?: boolean
  address?: { environment?: string; worktree?: string } | null
}

export async function resolveOrcaWorktreeSelector(
  orcaBin: string,
  cwd: string | undefined,
  signal: AbortSignal
): Promise<{ selector: string; id?: string; resolvedPath?: string } | null> {
  const ps = await runOrcaJson<{ worktrees?: OrcaWorktreeRow[] }>(
    orcaBin,
    ['worktree', 'ps', '--environment', 'local'],
    signal
  )
  const rows = ps.result?.worktrees ?? []
  if (rows.length === 0) return null

  const cleanCwd = cwd?.trim().replace(/\/+$/, '')
  if (cleanCwd) {
    // 1. Exact path match
    const exact = rows.find((r) => r.path?.replace(/\/+$/, '') === cleanCwd)
    if (exact?.address?.worktree) {
      return { selector: exact.address.worktree, id: exact.worktreeId, resolvedPath: exact.path }
    }
    // 2. Enclosing worktree match (deepest path wins)
    const enclosing = rows
      .filter((r) => r.path && cleanCwd.startsWith(`${r.path.replace(/\/+$/, '')}/`))
      .sort((a, b) => (b.path?.length ?? 0) - (a.path?.length ?? 0))[0]
    if (enclosing?.address?.worktree) {
      return { selector: enclosing.address.worktree, id: enclosing.worktreeId, resolvedPath: enclosing.path }
    }
    return null
  }

  // No cwd specified: pick active worktree, else first listed
  const active = rows.find((r) => r.isActive && r.address?.worktree) ?? rows[0]
  if (active?.address?.worktree) {
    return { selector: active.address.worktree, id: active.worktreeId, resolvedPath: active.path }
  }
  return null
}

async function inspectSession(
  orcaBin: string,
  orcaSessionId: string,
  signal: AbortSignal
): Promise<{ show: OrcaShowResult | null; read: OrcaReadResult | null }> {
  const fullId = orcaSessionId.startsWith('orca_session_id:')
    ? orcaSessionId
    : `orca_session_id:${orcaSessionId}`

  const [showEnv, readEnv] = await Promise.all([
    runOrcaJson<OrcaShowResult>(
      orcaBin,
      ['agent', 'show', fullId, '--environment', 'local'],
      signal
    ),
    runOrcaJson<OrcaReadResult>(
      orcaBin,
      ['agent', 'read', fullId, '--limit', '50', '--environment', 'local'],
      signal
    )
  ])

  return {
    show: showEnv.ok ? (showEnv.result ?? null) : null,
    read: readEnv.ok ? (readEnv.result ?? null) : null
  }
}

function normalizeUuid(raw: string): string {
  let out = raw.trim()
  if (out.startsWith('orca_session_id:')) {
    out = out.slice('orca_session_id:'.length)
  }
  if (out.startsWith('structured-agent-session-')) {
    out = out.slice('structured-agent-session-'.length)
  }
  const colonIdx = out.indexOf(':')
  if (colonIdx > 0) {
    out = out.slice(0, colonIdx)
  }
  return out
}

function extractLaunchHandles(rawResult: Record<string, unknown>): {
  orcaSessionId?: string
  handle?: string
  surface: 'chat' | 'terminal'
  paneKey?: string
} {
  const launch = (rawResult.launch ?? rawResult) as Record<string, unknown>
  const outcome = (launch.outcome ?? {}) as Record<string, unknown>
  const kind = outcome.kind === 'terminal' ? 'terminal' : 'chat'
  const handle =
    typeof outcome.handle === 'string'
      ? outcome.handle
      : typeof rawResult.agentTerminalHandle === 'string'
        ? rawResult.agentTerminalHandle
        : undefined

  let sessionId: string | undefined
  if (typeof outcome.sessionId === 'string' && outcome.sessionId) {
    sessionId = normalizeUuid(outcome.sessionId)
  } else if (handle?.startsWith('orca_session_id:')) {
    sessionId = normalizeUuid(handle)
  } else if (typeof launch.sessionId === 'string' && launch.sessionId) {
    sessionId = normalizeUuid(launch.sessionId)
  } else if (typeof launch.orcaSessionId === 'string' && launch.orcaSessionId) {
    sessionId = normalizeUuid(launch.orcaSessionId)
  } else if (typeof rawResult.sessionId === 'string' && rawResult.sessionId) {
    sessionId = normalizeUuid(rawResult.sessionId)
  } else if (kind === 'chat' && handle && !handle.startsWith('term_')) {
    sessionId = normalizeUuid(handle)
  }

  return {
    orcaSessionId: sessionId,
    handle: handle ?? (sessionId ? `orca_session_id:${sessionId}` : undefined),
    paneKey: typeof outcome.paneKey === 'string' ? outcome.paneKey : undefined,
    surface: kind
  }
}

async function discoverNewSessionId(
  orcaBin: string,
  worktreeSelector: string,
  agentId: string,
  paneKey: string,
  signal: AbortSignal
): Promise<string | undefined> {
  for (let i = 0; i < 12 && !signal.aborted; i++) {
    const env = await runOrcaJson<{ agents?: OrcaShowPlace[] }>(orcaBin,
      ['agent', 'list', '--environment', 'local', '--worktree', worktreeSelector], signal)
    const row = env.result?.agents?.find(a => a.agent === agentId && a.paneKey === paneKey)
    if (row?.orcaSessionId) return normalizeUuid(row.orcaSessionId)
    await sleep(600, signal)
  }
  return undefined
}

export async function listSelectableChats(cwd: string, agentId: string) {
  const signal = AbortSignal.timeout(8000)
  const bin = await resolveOrcaBinary()
  if (!bin) throw new Error('Orca CLI not found.')
  const wt = await resolveOrcaWorktreeSelector(bin, cwd, signal)
  if (!wt?.id) throw new Error('No matching local Orca workspace.')
  const env = await runOrcaJson<{ agents?: OrcaShowPlace[] }>(bin,
    ['agent', 'list', '--environment', 'local', '--worktree', wt.selector, '--state', 'done'], signal)
  if (!env.ok) throw new Error(env.error?.message || 'Could not list Orca sessions.')
  return (env.result?.agents ?? []).filter(a => a.kind === 'chat' && a.agent === agentId &&
    a.worktreeId === wt.id && a.orcaSessionId).map(a => ({ id: a.orcaSessionId!, title: a.title || agentId }))
}

function formatOrcaTabTitle(
  botName: string,
  chatType?: FeishuChatType,
  threadId?: string
): string {
  if (chatType === 'topic') {
    const shortTopic = threadId ? threadId.replace(/^omt_/, '').slice(-6) : ''
    return shortTopic ? `飞书 · ${botName} · 话题#${shortTopic}` : `飞书 · ${botName} · 话题`
  }
  if (chatType === 'group') {
    return `飞书 · ${botName} · 群聊`
  }
  if (chatType === 'p2p') {
    return `飞书 · ${botName} · 私聊`
  }
  return `飞书 · ${botName}`
}

export async function runViaOrcaWorkspaceSession(params: {
  agentId: string
  botName: string
  chatType?: FeishuChatType
  threadId?: string
  cwd?: string
  userPrompt: string
  systemPrompt?: string
  model?: string
  safetyMode: SafetyMode
  existingBinding?: OrcaSessionBinding
  signal: AbortSignal
  onBinding: (binding: OrcaSessionBinding) => Promise<void>
  onChunk?: (text: string) => void
}): Promise<{ handledByOrca: boolean; result?: AgentRunResult }> {
  const orcaBin = await resolveOrcaBinary()
  if (!orcaBin) return { handledByOrca: false }

  const wt = await resolveOrcaWorktreeSelector(orcaBin, params.cwd, params.signal)
  if (!wt) {
    return { handledByOrca: false }
  }

  const readOnlyPrefix =
    params.safetyMode === 'read-only'
      ? '[STRICT READ-ONLY MODE: Only inspect/read files and explain; do NOT edit files or run mutating commands.]\n\n'
      : ''

  let activeBinding = params.existingBinding
    ? {
        ...params.existingBinding,
        orcaSessionId: normalizeUuid(params.existingBinding.orcaSessionId)
      }
    : undefined
  let mailSubject: string | undefined
  let terminalBaseline: OrcaReadEntry[] = []
  if (activeBinding) {
    const check = await inspectSession(orcaBin, activeBinding.orcaSessionId, params.signal)
    const place = check.show?.places?.find(p => p.kind === activeBinding?.orcaSurface &&
      p.agent === params.agentId && wt.id && p.worktreeId === wt.id)
    if (!place || !check.read) return { handledByOrca: true, result: { ok: false, text: '',
      error: 'Bound Orca session unavailable in this workspace. Select another session or send /session new.' } }
    if (place.state !== 'done' || check.read.state === 'working') return { handledByOrca: true,
      result: { ok: false, text: '', error: 'Orca session is busy or waiting for input.' } }
    terminalBaseline = check.read.entries ?? []
  }

  if (!activeBinding) {
    // Launch a fresh visible Chat / Agent tab inside the target Orca workspace!
    const firstTurnParts: string[] = []
    if (params.systemPrompt?.trim()) {
      firstTurnParts.push(`[Bot Role & Rules]\n${params.systemPrompt.trim()}`)
    }
    firstTurnParts.push(`${readOnlyPrefix}${params.userPrompt}`)
    const fullFirstPrompt = firstTurnParts.join('\n\n')

    const launchArgs = [
      'agent',
      'launch',
      '--environment',
      'local',
      '--agent',
      params.agentId,
      '--worktree',
      wt.selector,
      '--prompt',
      fullFirstPrompt
    ]
    if (params.model?.trim()) {
      launchArgs.push('--model', params.model.trim())
    }

    const launchEnv = await runOrcaJson<Record<string, unknown>>(
      orcaBin,
      launchArgs,
      params.signal,
      wt.resolvedPath || params.cwd
    )

    if (!launchEnv.ok || !launchEnv.result) {
      return {
        handledByOrca: true,
        result: {
          ok: false,
          text: '',
          error: launchEnv.error?.message || 'Failed to launch agent in Orca workspace.'
        }
      }
    }

    const extracted = extractLaunchHandles(launchEnv.result)
    let sessionId = extracted.orcaSessionId
    if (!sessionId && extracted.paneKey) {
      sessionId = await discoverNewSessionId(
        orcaBin,
        wt.selector,
        params.agentId,
        extracted.paneKey,
        params.signal
      )
    }

    if (!sessionId) {
      return {
        handledByOrca: true,
        result: {
          ok: false,
          text: '',
          error: 'Agent launched in Orca, but session ID could not be resolved.'
        }
      }
    }

    const tabTitle = formatOrcaTabTitle(params.botName, params.chatType, params.threadId)
    if (extracted.surface === 'chat') {
      void runOrcaJson(
        orcaBin,
        ['chat', 'rename', '--environment', 'local', '--session', sessionId, '--name', tabTitle],
        params.signal
      ).catch(() => undefined)
    } else if (extracted.handle?.startsWith('term_')) {
      void runOrcaJson(
        orcaBin,
        [
          'terminal',
          'rename',
          '--environment',
          'local',
          '--terminal',
          extracted.handle,
          '--title',
          tabTitle
        ],
        params.signal
      ).catch(() => undefined)
    }

    activeBinding = {
      orcaSessionId: sessionId,
      orcaHandle:
        extracted.surface === 'chat'
          ? `orca_session_id:${sessionId}`
          : extracted.handle || `orca_session_id:${sessionId}`,
      orcaSurface: extracted.surface
    }
    await params.onBinding(activeBinding)
  } else {
    // Follow-up turn into the existing Orca session:
    // 1. Do NOT re-inject systemPrompt (already sent on session creation / context).
    // 2. Tell the agent explicitly that this mail came via an ephemeral Feishu relay terminal
    //    so it answers directly in chat instead of calling `orca orchestration reply`.
    const relayNote =
      '[Feishu Bridge Note: Relayed user message from Feishu/Lark (the sender terminal has already closed). Reply directly in this chat conversation ONLY — do NOT run `orca orchestration reply`.]'
    const body = `${readOnlyPrefix}${params.userPrompt}\n\n${relayNote}`
    // Send only agent mail: raw PTY input could reach a shell if the agent exits.
    const subject = `Feishu ${randomUUID()}`
    if (activeBinding.orcaSurface === 'chat') mailSubject = subject
    try {
      await deliverChatMail(orcaBin, wt.selector, activeBinding.orcaSessionId, subject,
        body, params.signal, (args, signal) => runOrcaJson(orcaBin, args, signal))
    } catch (err) {
      return { handledByOrca: true, result: { ok: false, text: '', error: String(err) } }
    }
  }

  // Poll `orca agent show` + `orca agent read` to stream chunks and capture completion
  let lastStreamed = ''
  let sawTurnActivity = false
  const pollStart = Date.now()

  while (!params.signal.aborted) {
    await sleep(1000, params.signal)
    if (params.signal.aborted) break

    const { show, read } = await inspectSession(orcaBin, activeBinding.orcaSessionId, params.signal)
    const placeState = show?.places?.find(p => p.worktreeId === wt.id && p.agent === params.agentId)?.state
    const readState = read?.state
    const entries = read?.entries ?? []

    // `read` returns a rolling window: a full window does not grow on the next turn.
    let start = 0
    if (!mailSubject && terminalBaseline.length) {
      let overlap = Math.min(entries.length, terminalBaseline.length)
      while (overlap && !terminalBaseline.slice(-overlap).every((e, i) =>
        e.kind === entries[i]?.kind && e.role === entries[i]?.role && e.text === entries[i]?.text)) overlap--
      start = overlap
    }
    const userIdx = entries.findIndex((e, i) => i >= start && e.kind === 'message' && e.role === 'user' &&
      (!mailSubject || e.text?.split('\n').includes(`Subject: ${mailSubject}`)))
    if (userIdx < 0 && params.existingBinding) continue
    const later = entries.slice(userIdx >= 0 ? userIdx + 1 : start)
    const nextUser = later.findIndex(e => e.kind === 'message' && e.role === 'user')
    const afterUser = nextUser < 0 ? later : later.slice(0, nextUser)
    if (userIdx >= 0 || placeState === 'working') sawTurnActivity = true

    const assistantText = afterUser
      .filter((e) => e.kind === 'message' && e.role === 'assistant' && typeof e.text === 'string')
      .map((e) => e.text!.trim())
      .filter(Boolean)
      .join('\n\n')

    if (assistantText && assistantText !== lastStreamed) {
      lastStreamed = assistantText
      params.onChunk?.(assistantText)
    }

    if (placeState === 'blocked' || placeState === 'waiting') {
      const waitNotice = assistantText
        ? `${assistantText}\n\n⏳ *(Agent is waiting for confirmation/input in Orca)*`
        : '⏳ *(Agent is waiting for confirmation/input in your Orca window…)*'
      if (waitNotice !== lastStreamed) {
        lastStreamed = waitNotice
        params.onChunk?.(waitNotice)
      }
      continue
    }

    const errEntry = afterUser.find((e) => e.kind === 'error' && typeof e.text === 'string')
    const isSettled =
      placeState === 'done' && readState !== 'working' && (sawTurnActivity || Date.now() - pollStart > 5000)

    if (errEntry && placeState !== 'working' && readState !== 'working') {
      return {
        handledByOrca: true,
        result: {
          ok: false,
          text: assistantText,
          error: errEntry.text
        }
      }
    }

    if (isSettled && (assistantText.length > 0 || userIdx >= 0)) {
      const fallbackMsg = show?.places?.[0]?.lastAssistantMessage?.trim() ?? ''
      const finalReply = assistantText || (!params.existingBinding ? fallbackMsg : '')
      if (finalReply) {
        return {
          handledByOrca: true,
          result: {
            ok: true,
            text: finalReply
          }
        }
      }
    }
  }

  return {
    handledByOrca: true,
    result: {
      ok: false,
      text: lastStreamed,
      error: 'Task timed out or cancelled.',
      lateReply: {
        orcaSessionId: activeBinding.orcaSessionId,
        orcaSurface: activeBinding.orcaSurface,
        worktreeId: wt.id,
        agentId: params.agentId,
        mailSubject,
        terminalBaseline,
        lastStreamed
      }
    }
  }
}

export type LateReplyWatchOutcome =
  | 'delivered'
  | 'already-delivered'
  | 'settled-without-reply'
  | 'expired'
  | 'cancelled'
  | 'unavailable'

export interface LateReplyWatchOptions {
  signal: AbortSignal
  /** Upper bound for background polling, e.g. 30 minutes. */
  timeoutMs: number
  pollMs?: number
  onLateReply: (text: string) => Promise<void> | void
}

function isBaselineMatch(
  baseline: LateReplyTurnSnapshot[],
  entries: OrcaReadEntry[],
  overlap: number
): boolean {
  return baseline.slice(-overlap).every((e, i) =>
    e.kind === entries[i]?.kind && e.role === entries[i]?.role && e.text === entries[i]?.text
  )
}

/**
 * Keeps polling a timed-out Orca session in the background and reports the
 * turn's final assistant reply at most once. The turn is located exactly like
 * the foreground poll loop (mail subject for chat mail, rolling-window overlap
 * for terminal input), so a reply that was already streamed before the timeout
 * is not sent again.
 */
export async function watchForLateReply(
  ctx: LateReplyContext,
  opts: LateReplyWatchOptions
): Promise<LateReplyWatchOutcome> {
  const orcaBin = await resolveOrcaBinary()
  if (!orcaBin) return 'unavailable'
  const deadline = Date.now() + Math.max(0, opts.timeoutMs)
  const pollMs = Math.max(1000, opts.pollMs ?? 5000)
  let missingSession = 0
  let missingPlace = 0

  while (!opts.signal.aborted && Date.now() < deadline) {
    await sleep(pollMs, opts.signal)
    if (opts.signal.aborted) break

    const { show, read } = await inspectSession(orcaBin, ctx.orcaSessionId, opts.signal)
    if (!show || !read) {
      missingSession += 1
      if (missingSession >= 3) return 'unavailable'
      continue
    }
    missingSession = 0

    const place = show.places?.find(
      (p) =>
        p.kind === ctx.orcaSurface &&
        p.agent === ctx.agentId &&
        (!ctx.worktreeId || p.worktreeId === ctx.worktreeId)
    )
    if (!place) {
      missingPlace += 1
      if (missingPlace >= 3) return 'unavailable'
      continue
    }
    missingPlace = 0

    const entries = read.entries ?? []
    let start = 0
    if (!ctx.mailSubject && ctx.terminalBaseline.length) {
      let overlap = Math.min(entries.length, ctx.terminalBaseline.length)
      while (overlap && !isBaselineMatch(ctx.terminalBaseline, entries, overlap)) overlap--
      start = overlap
    }
    const userIdx = entries.findIndex(
      (e, i) =>
        i >= start &&
        e.kind === 'message' &&
        e.role === 'user' &&
        (!ctx.mailSubject || Boolean(e.text?.split('\n').includes(`Subject: ${ctx.mailSubject}`)))
    )
    if (userIdx < 0) continue

    const later = entries.slice(userIdx + 1)
    const nextUser = later.findIndex((e) => e.kind === 'message' && e.role === 'user')
    const afterUser = nextUser < 0 ? later : later.slice(0, nextUser)
    const assistantText = afterUser
      .filter((e) => e.kind === 'message' && e.role === 'assistant' && typeof e.text === 'string')
      .map((e) => e.text!.trim())
      .filter(Boolean)
      .join('\n\n')

    const placeState = place.state
    if (placeState === 'working' || read.state === 'working') continue
    if (placeState === 'blocked' || placeState === 'waiting') continue
    if (placeState !== 'done') continue

    if (assistantText) {
      if (assistantText === ctx.lastStreamed) return 'already-delivered'
      await opts.onLateReply(assistantText)
      return 'delivered'
    }
    // Settled without any assistant text: only an explicit error ends the turn.
    if (afterUser.some((e) => e.kind === 'error' && typeof e.text === 'string')) {
      return 'settled-without-reply'
    }
  }

  return opts.signal.aborted ? 'cancelled' : 'expired'
}
