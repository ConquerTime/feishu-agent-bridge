import { randomUUID } from 'node:crypto'
import type * as Lark from '@larksuiteoapi/node-sdk'
import type { OrcaWorkerApi } from 'orca/worker'
import type { BotConfig, FeishuChatType, TaskHistoryItem } from '../shared/types'
import { listSelectableChats, watchForLateReply } from './agents/orcaSessionRunner'
import type { AgentRegistry } from './agents/adapters'
import type { LateReplyContext } from './agents/types'
import type { CardActionPayload, CardActionResponse, FeishuBotManager } from './feishu/botManager'
import {
  buildConfirmCard,
  buildReplyCard,
  patchCardMessage,
  sendCardReply,
  sendTextReply
} from './feishu/cardBuilder'
import type { ParsedFeishuMessage } from './feishu/messageParser'
import { evaluateTriggerRules, isBotAdmin, parseBuiltinCommand } from './rules/ruleEngine'
import { makeSessionKey, type SessionStore } from './session/sessionStore'
import type { BotStore } from './store/botStore'
import { notifyUser, readWorkspaceDefaults } from './store/hostCall'
import type { LogStore } from './store/logStore'

interface PendingConfirmation {
  token: string
  botId: string
  chatId: string
  chatType: FeishuChatType
  threadId?: string
  replyToMessageId: string
  senderOpenId: string
  sessionKey: string
  agentId: string
  model?: string
  cwd: string
  prompt: string
  createdAt: number
  taskId: string
}

const CONFIRM_TTL_MS = 5 * 60 * 1000
const STREAM_PATCH_INTERVAL_MS = 850
const MAX_TASK_HISTORY = 50
/** How long a timed-out turn is still watched for its eventual final reply. */
const LATE_REPLY_WINDOW_MS = 30 * 60 * 1000
const LATE_REPLY_POLL_MS = 5000

function jsonClean<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T
}

export class MessagePipeline {
  private readonly runningChats = new Set<string>()
  private readonly pendingConfirms = new Map<string, PendingConfirmation>()
  private readonly recentTasks: TaskHistoryItem[] = []
  private readonly lateWatchers = new Set<AbortController>()
  private readonly orca: OrcaWorkerApi
  private readonly botStore: BotStore
  private readonly sessions: SessionStore
  private readonly agents: AgentRegistry
  private readonly logs: LogStore
  private botManager!: FeishuBotManager

  constructor(params: {
    orca: OrcaWorkerApi
    botStore: BotStore
    sessions: SessionStore
    agents: AgentRegistry
    logs: LogStore
  }) {
    this.orca = params.orca
    this.botStore = params.botStore
    this.sessions = params.sessions
    this.agents = params.agents
    this.logs = params.logs
  }

  attachBotManager(manager: FeishuBotManager): void {
    this.botManager = manager
  }

  listRecentTasks(): TaskHistoryItem[] {
    return [...this.recentTasks]
  }

  clearHistory(botId?: string): void {
    if (!botId) {
      this.recentTasks.length = 0
      return
    }
    for (let i = this.recentTasks.length - 1; i >= 0; i--) {
      if (this.recentTasks[i]?.botId === botId) {
        this.recentTasks.splice(i, 1)
      }
    }
  }

  /** Stops all background late-reply watchers (called on worker deactivate). */
  dispose(): void {
    for (const controller of this.lateWatchers) {
      controller.abort()
    }
    this.lateWatchers.clear()
  }

  private upsertTask(task: TaskHistoryItem): void {
    const idx = this.recentTasks.findIndex((t) => t.id === task.id)
    if (idx >= 0) {
      this.recentTasks[idx] = task
    } else {
      this.recentTasks.unshift(task)
      if (this.recentTasks.length > MAX_TASK_HISTORY) {
        this.recentTasks.length = MAX_TASK_HISTORY
      }
    }
    try {
      this.orca.panels.post('bridge.taskUpdated', { task: jsonClean(task) })
    } catch {
      // Ignore if no panel open
    }
  }

  async handleIncomingMessage(
    bot: BotConfig,
    client: Lark.Client,
    msg: ParsedFeishuMessage
  ): Promise<void> {
    const ruleResult = evaluateTriggerRules(bot, msg)
    if (!ruleResult.allowed) {
      this.logs.info(
        'rules',
        `Ignored ${msg.chatType} message (${ruleResult.reason ?? 'filtered'})`,
        bot.id
      )
      return
    }

    const stats = await this.botStore.recordMessageReceived(bot.id)
    try {
      this.orca.panels.post('bridge.botRuntime', {
        id: bot.id,
        runtime: this.botManager.getRuntime(bot.id),
        stats
      })
    } catch {
      // No open panel
    }

    const sessionKey = makeSessionKey(msg.chatType, msg.chatId, msg.senderOpenId, msg.threadId)
    const text = msg.cleanText.trim()
    const replyInThread = msg.chatType === 'topic'

    // Log metadata only — never log full user message content
    this.logs.info(
      'pipeline',
      `Accepted ${msg.chatType} msg (${msg.messageType}, ${text.length} chars, session=${sessionKey})`,
      bot.id
    )

    if (!text) {
      await sendTextReply(client, {
        chatId: msg.chatId,
        replyToMessageId: msg.messageId,
        replyInThread,
        text: 'Please send a text or rich-text message.'
      })
      return
    }

    const builtin = parseBuiltinCommand(text)
    if (builtin) {
      await this.handleBuiltinCommand(bot, client, msg, sessionKey, builtin)
      return
    }

    const session = this.sessions.get(bot.id, sessionKey)
    const agentId = session?.agentIdOverride || bot.agentId || this.agents.getDefaultAvailableId()
    const effectiveModel = session?.modelOverride ?? (bot.model.trim() || undefined)
    const adapter = this.agents.getAdapter(agentId)
    if (!adapter) {
      await sendTextReply(client, {
        chatId: msg.chatId,
        replyToMessageId: msg.messageId,
        replyInThread,
        text: `Configured agent "${agentId}" is not available. Please check plugin settings.`
      })
      return
    }

    const runtime = this.botManager.getRuntime(bot.id)
    if (runtime.activeTasks >= bot.maxConcurrency) {
      await sendTextReply(client, {
        chatId: msg.chatId,
        replyToMessageId: msg.messageId,
        replyInThread,
        text: `Bot is currently busy (${runtime.activeTasks}/${bot.maxConcurrency} tasks running). Please try again shortly.`
      })
      return
    }

    let cwd = bot.cwd.trim()
    if (!cwd) {
      const ws = await readWorkspaceDefaults(this.orca)
      cwd = ws.defaultCwd
    }

    if (this.isChatBusy(bot.id, sessionKey)) {
      await sendTextReply(client, {
        chatId: msg.chatId,
        replyToMessageId: msg.messageId,
        replyInThread,
        text: 'This chat already has a pending or running task.'
      })
      return
    }
    if (bot.safetyMode === 'confirm') {
      await this.requestUserConfirmation({
        bot,
        client,
        msg,
        sessionKey,
        agentId,
        agentName: adapter.displayName,
        model: effectiveModel,
        cwd,
        prompt: text
      })
      return
    }

    await this.executeAgentTask({
      bot,
      client,
      chatId: msg.chatId,
      chatType: msg.chatType,
      threadId: msg.threadId,
      replyToMessageId: msg.messageId,
      senderOpenId: msg.senderOpenId,
      sessionKey,
      agentId,
      model: effectiveModel,
      cwd,
      prompt: text
    })
  }

  isChatBusy(botId: string, sessionKey?: string): boolean {
    this.pruneExpiredConfirms()
    const prefix = `${botId}::`
    return (sessionKey ? this.runningChats.has(prefix + sessionKey) : [...this.runningChats].some(k => k.startsWith(prefix))) ||
      [...this.pendingConfirms.values()].some(p => p.botId === botId && (!sessionKey || p.sessionKey === sessionKey))
  }

  async sessionOptions(bot: BotConfig, sessionKey: string) {
    const rec = this.sessions.get(bot.id, sessionKey)
    const agent = rec?.agentIdOverride || bot.agentId || this.agents.getDefaultAvailableId()
    const cwd = bot.cwd.trim() || (await readWorkspaceDefaults(this.orca)).defaultCwd
    const chats = await listSelectableChats(cwd, agent)
    return chats.filter(c => !this.sessions.isBoundElsewhere(c.id, bot.id, sessionKey))
  }

  async selectSession(
    bot: BotConfig,
    sessionKey: string,
    chatId: string,
    chatType: FeishuChatType,
    id: string | null,
    threadId?: string
  ) {
    if (id !== null && !(await this.sessionOptions(bot, sessionKey)).some(c => c.id === id)) {
      throw new Error('Select an idle Orca Chat in this workspace for the configured agent.')
    }
    if (this.isChatBusy(bot.id, sessionKey)) throw new Error('Finish or cancel the current task before switching sessions.')
    if (id === null) {
      await this.sessions.clearOrcaBinding(bot.id, sessionKey)
    } else {
      if (this.sessions.isBoundElsewhere(id, bot.id, sessionKey)) throw new Error('Session already in use by another chat.')
      await this.sessions.bindOrcaSession({
        botId: bot.id,
        sessionKey,
        chatId,
        chatType,
        threadId,
        orcaSessionId: id,
        orcaHandle: `orca_session_id:${id}`,
        orcaSurface: 'chat'
      })
    }
    this.orca.panels.post('bridge.sessionsUpdated', { botId: bot.id, sessions: jsonClean(this.sessions.listByBot(bot.id)) })
  }

  private async handleBuiltinCommand(
    bot: BotConfig,
    client: Lark.Client,
    msg: ParsedFeishuMessage,
    sessionKey: string,
    cmd: NonNullable<ReturnType<typeof parseBuiltinCommand>>
  ): Promise<void> {
    const replyInThread = msg.chatType === 'topic'
    const reply = (text: string) =>
      sendTextReply(client, {
        chatId: msg.chatId,
        replyToMessageId: msg.messageId,
        replyInThread,
        text
      })

    if (cmd.kind === 'help') {
      const helpText = [
        `${bot.name} — Available Commands:`,
        '/help — Show this help message',
        '/session new — Start a new Orca session on the next message',
        '/session list | /session <id> — Choose an open Orca Chat (admin DM only)',
        '/reset — Clear conversation history for this chat',
        '/status — Show bot connection, active agent, model & safety mode',
        '/agent <name> — Switch active agent for this chat (admins only)',
        '/model <name|default> — Override model for this chat (admins only)'
      ].join('\n')
      await reply(helpText)
      return
    }

    if (cmd.kind === 'session') {
      try {
        if (cmd.selection === 'new') {
          await this.selectSession(bot, sessionKey, msg.chatId, msg.chatType, null, msg.threadId)
          await reply('下一条消息将在 Orca 新开会话，原会话不会删除。')
        } else if (!isBotAdmin(bot, msg.senderOpenId) || msg.chatType !== 'p2p') {
          await reply('仅管理员私聊可列出或选择已有 Orca 会话。群聊或群话题请在本机插件面板选择。')
        } else if (!cmd.selection || cmd.selection === 'list') {
          const options = await this.sessionOptions(bot, sessionKey)
          await reply(['使用 /session new 新开，或 /session <完整 ID> 续聊。',
            ...options.map(o => `${o.title} · ${o.id}`), ...(options.length ? [] : ['当前没有可选的空闲 Chat。'])].join('\n'))
        } else {
          await this.selectSession(bot, sessionKey, msg.chatId, msg.chatType, cmd.selection, msg.threadId)
          await reply(`下一条消息将续聊 Orca 会话 ${cmd.selection}。`)
        }
      } catch (err) { await reply(err instanceof Error ? err.message : String(err)) }
      return
    }
    if (cmd.kind !== 'status' && this.isChatBusy(bot.id, sessionKey)) {
      await reply('Finish or cancel the current task before changing this chat.')
      return
    }
    if (cmd.kind === 'reset') {
      await this.sessions.clear(bot.id, sessionKey)
      this.orca.panels.post('bridge.sessionsUpdated', {
        botId: bot.id,
        sessions: jsonClean(this.sessions.listByBot(bot.id))
      })
      await reply('Conversation context has been cleared.')
      return
    }

    if (cmd.kind === 'status') {
      const rec = this.sessions.get(bot.id, sessionKey)
      const activeAgent = rec?.agentIdOverride || bot.agentId || this.agents.getDefaultAvailableId()
      const activeModel = rec?.modelOverride || bot.model.trim() || '(CLI default)'
      const rt = this.botManager.getRuntime(bot.id)
      const st = this.botStore.getStats(bot.id)
      const statusText = [
        `Bot: ${bot.name} (${rt.state})`,
        `Chat kind: ${msg.chatType}${msg.threadId ? ` (${msg.threadId})` : ''}`,
        `Agent: ${activeAgent}`,
        `Model: ${activeModel}`,
        `Safety mode: ${bot.safetyMode}`,
        `Active tasks: ${rt.activeTasks}/${bot.maxConcurrency}`,
        `Orca session: ${rec?.orcaSessionId || '(new on next message)'}`,
        `Session turns: ${Math.floor((rec?.turns.length ?? 0) / 2)}/${bot.maxHistoryTurns}`,
        `Today messages: ${st.todayMessages}`
      ].join('\n')
      await reply(statusText)
      return
    }

    if (cmd.kind === 'agent') {
      if (!isBotAdmin(bot, msg.senderOpenId)) {
        await reply('Permission denied: only configured bot admins can switch agents.')
        return
      }
      const list = this.agents.listCached()
      if (!cmd.targetAgent) {
        const available = list
          .map((a) => `- ${a.id} (${a.available ? 'available' : 'unavailable'})`)
          .join('\n')
        await reply(`Usage: /agent <name>\nDetected agents:\n${available}`)
        return
      }
      const found = list.find((a) => a.id === cmd.targetAgent && a.available)
      if (!found) {
        await reply(`Agent "${cmd.targetAgent}" is not available on this host.`)
        return
      }
      await this.sessions.setAgentOverride(
        bot.id,
        sessionKey,
        msg.chatId,
        msg.chatType,
        found.id,
        msg.threadId
      )
      this.orca.panels.post('bridge.sessionsUpdated', {
        botId: bot.id,
        sessions: jsonClean(this.sessions.listByBot(bot.id))
      })
      await reply(`Switched session agent to "${found.displayName}" (${found.id}).`)
      return
    }

    if (cmd.kind === 'model') {
      if (!isBotAdmin(bot, msg.senderOpenId)) {
        await reply('Permission denied: only configured bot admins can switch models.')
        return
      }
      if (!cmd.targetModel) {
        const rec = this.sessions.get(bot.id, sessionKey)
        const cur = rec?.modelOverride || bot.model.trim() || '(CLI default)'
        await reply(`Current model: ${cur}\nUsage: /model <model-id> or /model default`)
        return
      }
      const nextModel =
        cmd.targetModel.toLowerCase() === 'default' ? undefined : cmd.targetModel
      await this.sessions.setModelOverride(
        bot.id,
        sessionKey,
        msg.chatId,
        msg.chatType,
        nextModel,
        msg.threadId
      )
      this.orca.panels.post('bridge.sessionsUpdated', {
        botId: bot.id,
        sessions: jsonClean(this.sessions.listByBot(bot.id))
      })
      await reply(
        nextModel
          ? `Switched session model to "${nextModel}".`
          : `Reset session model to bot default (${bot.model.trim() || 'CLI default'}).`
      )
    }
  }

  private async requestUserConfirmation(params: {
    bot: BotConfig
    client: Lark.Client
    msg: ParsedFeishuMessage
    sessionKey: string
    agentId: string
    agentName: string
    model?: string
    cwd: string
    prompt: string
  }): Promise<void> {
    this.pruneExpiredConfirms()
    const token = randomUUID()
    const taskId = randomUUID()
    const preview =
      params.prompt.length > 160 ? `${params.prompt.slice(0, 160)}…` : params.prompt

    const pending: PendingConfirmation = {
      token,
      botId: params.bot.id,
      chatId: params.msg.chatId,
      chatType: params.msg.chatType,
      threadId: params.msg.threadId,
      replyToMessageId: params.msg.messageId,
      senderOpenId: params.msg.senderOpenId,
      sessionKey: params.sessionKey,
      agentId: params.agentId,
      model: params.model,
      cwd: params.cwd,
      prompt: params.prompt,
      createdAt: Date.now(),
      taskId
    }
    this.pendingConfirms.set(token, pending)

    this.upsertTask({
      id: taskId,
      botId: params.bot.id,
      sessionKey: params.sessionKey,
      chatType: params.msg.chatType,
      threadId: params.msg.threadId,
      agentId: params.agentId,
      status: 'pending_confirm',
      durationMs: 0,
      createdAt: pending.createdAt,
      promptPreview: `[Confirm] ${params.prompt.length} chars`
    })

    const cardJson = buildConfirmCard({
      botName: params.bot.name,
      agentName: params.agentName,
      cwd: params.cwd,
      promptPreview: preview,
      token,
      botId: params.bot.id
    })

    await sendCardReply(params.client, {
      chatId: params.msg.chatId,
      replyToMessageId: params.msg.messageId,
      replyInThread: params.msg.chatType === 'topic',
      cardJson
    })
  }

  async handleCardAction(
    bot: BotConfig,
    client: Lark.Client,
    payload: CardActionPayload
  ): Promise<CardActionResponse> {
    this.pruneExpiredConfirms()
    const pending = this.pendingConfirms.get(payload.token)
    if (!pending || pending.botId !== bot.id) {
      return {
        toast: { type: 'warning', content: 'Confirmation expired or already processed.' }
      }
    }

    // Only the original sender or a configured admin may approve/reject
    const isOriginator = Boolean(payload.operatorOpenId) && pending.senderOpenId === payload.operatorOpenId
    const isAdmin = isBotAdmin(bot, payload.operatorOpenId)
    if (!isOriginator && !isAdmin) {
      return {
        toast: { type: 'error', content: 'Only the requester or a bot admin can confirm.' }
      }
    }

    this.pendingConfirms.delete(payload.token)
    const adapter = this.agents.getAdapter(pending.agentId)
    const preview =
      pending.prompt.length > 160 ? `${pending.prompt.slice(0, 160)}…` : pending.prompt

    if (payload.action === 'reject') {
      this.upsertTask({
        id: pending.taskId,
        botId: bot.id,
        sessionKey: pending.sessionKey,
        chatType: pending.chatType,
        threadId: pending.threadId,
        agentId: pending.agentId,
        status: 'cancelled',
        durationMs: Date.now() - pending.createdAt,
        createdAt: pending.createdAt,
        promptPreview: `[Cancelled] ${pending.prompt.length} chars`
      })
      const updatedCard = JSON.parse(
        buildConfirmCard({
          botName: bot.name,
          agentName: adapter?.displayName ?? pending.agentId,
          cwd: pending.cwd,
          promptPreview: preview,
          token: payload.token,
          botId: bot.id,
          resolved: 'rejected'
        })
      ) as Record<string, unknown>

      return {
        toast: { type: 'info', content: 'Task cancelled.' },
        card: { type: 'raw', data: updatedCard }
      }
    }

    // Approved: execute asynchronously so card callback ACKs within 3s
    void this.executeAgentTask({
      bot,
      client,
      chatId: pending.chatId,
      chatType: pending.chatType,
      threadId: pending.threadId,
      replyToMessageId: pending.replyToMessageId,
      senderOpenId: pending.senderOpenId,
      sessionKey: pending.sessionKey,
      agentId: pending.agentId,
      model: pending.model,
      cwd: pending.cwd,
      prompt: pending.prompt,
      existingTaskId: pending.taskId
    }).catch((err) => {
      this.logs.error('pipeline', `Confirmed task failed: ${String(err)}`, bot.id)
    })

    const approvedCard = JSON.parse(
      buildConfirmCard({
        botName: bot.name,
        agentName: adapter?.displayName ?? pending.agentId,
        cwd: pending.cwd,
        promptPreview: preview,
        token: payload.token,
        botId: bot.id,
        resolved: 'approved'
      })
    ) as Record<string, unknown>

    return {
      toast: { type: 'success', content: 'Approved — running agent…' },
      card: { type: 'raw', data: approvedCard }
    }
  }

  private pruneExpiredConfirms(): void {
    const now = Date.now()
    for (const [token, item] of this.pendingConfirms.entries()) {
      if (now - item.createdAt > CONFIRM_TTL_MS) {
        this.pendingConfirms.delete(token)
      }
    }
  }

  /**
   * After a task times out, keep watching the same Orca session until the turn
   * settles, then push its final reply back to the same Feishu chat once.
   * Bounded by LATE_REPLY_WINDOW_MS and cancelled on worker shutdown.
   */
  private startLateReplyWatch(params: {
    bot: BotConfig
    client: Lark.Client
    chatId: string
    chatType: FeishuChatType
    threadId?: string
    replyToMessageId: string
    senderOpenId: string
    sessionKey: string
    prompt: string
    agentName: string
    maxHistoryTurns: number
    context: LateReplyContext
  }): void {
    const controller = new AbortController()
    this.lateWatchers.add(controller)
    const replyInThread = params.chatType === 'topic'
    this.logs.info(
      'pipeline',
      `Task timed out; watching Orca session ${params.context.orcaSessionId} for a late reply (up to ${LATE_REPLY_WINDOW_MS / 60_000} min)`,
      params.bot.id
    )

    void watchForLateReply(params.context, {
      signal: controller.signal,
      timeoutMs: LATE_REPLY_WINDOW_MS,
      pollMs: LATE_REPLY_POLL_MS,
      onLateReply: async (text) => {
        await sendCardReply(params.client, {
          chatId: params.chatId,
          replyToMessageId: params.replyToMessageId,
          replyInThread,
          cardJson: buildReplyCard({
            title: `${params.bot.name} · ⏳ 迟到回复`,
            body: text,
            status: 'done',
            footer: `${params.agentName} · 任务超时后补发`
          })
        })
        await this.sessions.appendTurn({
          botId: params.bot.id,
          sessionKey: params.sessionKey,
          chatId: params.chatId,
          chatType: params.chatType,
          threadId: params.threadId,
          senderOpenId: params.senderOpenId,
          userText: params.prompt,
          assistantText: text,
          maxHistoryTurns: params.maxHistoryTurns
        })
        try {
          this.orca.panels.post('bridge.sessionsUpdated', {
            botId: params.bot.id,
            sessions: jsonClean(this.sessions.listByBot(params.bot.id))
          })
        } catch {
          // Ignore
        }
        this.logs.info(
          'pipeline',
          `Delivered late reply (${text.length} chars) after timeout`,
          params.bot.id
        )
      }
    })
      .then((outcome) => {
        if (outcome === 'delivered') return
        this.logs.info('pipeline', `Late-reply watch ended: ${outcome}`, params.bot.id)
      })
      .catch((err) => {
        this.logs.warn(
          'pipeline',
          `Late-reply watch failed: ${err instanceof Error ? err.message : String(err)}`,
          params.bot.id
        )
      })
      .finally(() => {
        this.lateWatchers.delete(controller)
      })
  }

  private async executeAgentTask(params: {
    bot: BotConfig
    client: Lark.Client
    chatId: string
    chatType: FeishuChatType
    threadId?: string
    replyToMessageId: string
    senderOpenId: string
    sessionKey: string
    agentId: string
    model?: string
    cwd: string
    prompt: string
    existingTaskId?: string
  }): Promise<void> {
    const adapter = this.agents.getAdapter(params.agentId)
    if (!adapter) return

    const replyInThread = params.chatType === 'topic'
    const chatKey = `${params.bot.id}::${params.sessionKey}`
    if (this.runningChats.has(chatKey)) {
      await sendTextReply(params.client, {
        chatId: params.chatId,
        replyToMessageId: params.replyToMessageId,
        replyInThread,
        text: 'This chat already has a running task. Please wait for its reply.'
      })
      return
    }
    this.runningChats.add(chatKey)
    const taskId = params.existingTaskId ?? randomUUID()
    const startedAt = Date.now()
    const controller = new AbortController()
    const timeoutMs = params.bot.timeoutSec * 1000
    let timedOut = false
    const timeoutTimer = setTimeout(() => {
      timedOut = true
      controller.abort()
    }, timeoutMs)

    this.botManager.adjustActiveTasks(params.bot.id, 1)
    this.upsertTask({
      id: taskId,
      botId: params.bot.id,
      sessionKey: params.sessionKey,
      chatType: params.chatType,
      threadId: params.threadId,
      agentId: params.agentId,
      status: 'running',
      durationMs: 0,
      createdAt: startedAt,
      promptPreview: `Task (${params.prompt.length} chars) · ${adapter.displayName}`
    })

    let streamMessageId: string | undefined
    let lastPatchAt = 0
    let lastStreamedText = ''
    let pendingPatchText: string | null = null
    let patchInFlight = false

    const flushPatch = async (text: string) => {
      if (!streamMessageId || patchInFlight) {
        pendingPatchText = text
        return
      }
      patchInFlight = true
      lastPatchAt = Date.now()
      try {
        await patchCardMessage(
          params.client,
          streamMessageId,
          buildReplyCard({
            title: `${params.bot.name} · Thinking…`,
            body: text,
            status: 'streaming',
            footer: `${adapter.displayName} · running`
          })
        )
      } catch {
        // Ignore transient patch errors
      } finally {
        patchInFlight = false
        if (pendingPatchText && pendingPatchText !== text) {
          const next = pendingPatchText
          pendingPatchText = null
          if (Date.now() - lastPatchAt >= STREAM_PATCH_INTERVAL_MS) {
            void flushPatch(next)
          }
        }
      }
    }

    try {
      if (params.bot.replyStyle === 'stream') {
        streamMessageId = await sendCardReply(params.client, {
          chatId: params.chatId,
          replyToMessageId: params.replyToMessageId,
          replyInThread,
          cardJson: buildReplyCard({
            title: `${params.bot.name} · Thinking…`,
            body: 'Running agent…',
            status: 'streaming',
            footer: `${adapter.displayName} · ${params.bot.safetyMode}`
          })
        })
      }

      const existingSession = this.sessions.get(params.bot.id, params.sessionKey)
      const existingBinding =
        existingSession?.orcaSessionId && existingSession.orcaHandle && existingSession.orcaSurface
          ? {
              orcaSessionId: existingSession.orcaSessionId,
              orcaHandle: existingSession.orcaHandle,
              orcaSurface: existingSession.orcaSurface
            }
          : undefined

      const onStreamChunk =
        params.bot.replyStyle === 'stream'
          ? (chunkText: string) => {
              lastStreamedText = chunkText
              if (Date.now() - lastPatchAt >= STREAM_PATCH_INTERVAL_MS) {
                void flushPatch(chunkText)
              } else {
                pendingPatchText = chunkText
              }
            }
          : undefined

      const modelLabel = params.model ? ` (${params.model})` : ''

      // Execute exclusively via Orca Workspace Session (zero raw CLI fallback)
      const result = await adapter.run(
        {
          prompt: params.prompt,
          systemPrompt: params.bot.systemPrompt,
          model: params.model,
          cwd: params.cwd,
          sessionKey: params.sessionKey,
          safetyMode: params.bot.safetyMode,
          signal: controller.signal,
          orcaContext: {
            botName: params.bot.name,
            chatType: params.chatType,
            threadId: params.threadId,
            existingBinding,
            onBinding: async (binding) => {
              if (this.sessions.isBoundElsewhere(binding.orcaSessionId, params.bot.id, params.sessionKey)) {
                throw new Error('This Orca session is already linked to another Feishu chat.')
              }
              await this.sessions.bindOrcaSession({
                botId: params.bot.id,
                sessionKey: params.sessionKey,
                chatId: params.chatId,
                chatType: params.chatType,
                threadId: params.threadId,
                senderOpenId: params.senderOpenId,
                orcaSessionId: binding.orcaSessionId,
                orcaHandle: binding.orcaHandle,
                orcaSurface: binding.orcaSurface
              })
              try {
                this.orca.panels.post('bridge.sessionsUpdated', {
                  botId: params.bot.id,
                  sessions: jsonClean(this.sessions.listByBot(params.bot.id))
                })
              } catch {
                // Ignore
              }
            }
          }
        },
        onStreamChunk
      )

      const durationMs = Date.now() - startedAt
      const stats = await this.botStore.recordTaskCompleted(params.bot.id, result.ok, durationMs)
      const willWatchLateReply = timedOut && !result.ok && Boolean(result.lateReply)
      const timeoutNotice = willWatchLateReply
        ? '\n\n本轮任务已超时，Bridge 会继续关注该会话；如果 Agent 稍后完成，会用「⏳ 迟到回复」补发。'
        : ''
      const finalBody = result.ok
        ? result.text || '(Agent returned an empty response)'
        : `Task failed: ${result.error || 'Unknown error'}${timeoutNotice}`

      if (willWatchLateReply && result.lateReply) {
        this.startLateReplyWatch({
          bot: params.bot,
          client: params.client,
          chatId: params.chatId,
          chatType: params.chatType,
          threadId: params.threadId,
          replyToMessageId: params.replyToMessageId,
          senderOpenId: params.senderOpenId,
          sessionKey: params.sessionKey,
          prompt: params.prompt,
          agentName: adapter.displayName,
          maxHistoryTurns: params.bot.maxHistoryTurns,
          context: result.lateReply
        })
      }

      if (streamMessageId) {
        await patchCardMessage(
          params.client,
          streamMessageId,
          buildReplyCard({
            title: result.ok ? params.bot.name : `${params.bot.name} · Error`,
            body: finalBody,
            status: result.ok ? 'done' : 'error',
            footer: `${adapter.displayName}${modelLabel} · ${(durationMs / 1000).toFixed(1)}s`
          })
        )
      } else {
        await sendCardReply(params.client, {
          chatId: params.chatId,
          replyToMessageId: params.replyToMessageId,
          replyInThread,
          cardJson: buildReplyCard({
            title: result.ok ? params.bot.name : `${params.bot.name} · Error`,
            body: finalBody,
            status: result.ok ? 'done' : 'error',
            footer: `${adapter.displayName}${modelLabel} · ${(durationMs / 1000).toFixed(1)}s`
          })
        })
      }

      if (result.ok) {
        await this.sessions.appendTurn({
          botId: params.bot.id,
          sessionKey: params.sessionKey,
          chatId: params.chatId,
          chatType: params.chatType,
          threadId: params.threadId,
          senderOpenId: params.senderOpenId,
          userText: params.prompt,
          assistantText: finalBody,
          maxHistoryTurns: params.bot.maxHistoryTurns
        })
        try {
          this.orca.panels.post('bridge.sessionsUpdated', {
            botId: params.bot.id,
            sessions: jsonClean(this.sessions.listByBot(params.bot.id))
          })
        } catch {
          // Ignore
        }
      } else {
        await notifyUser(
          this.orca,
          `Feishu Bot "${params.bot.name}" — Task Failed`,
          result.error || 'Agent execution failed'
        )
      }

      this.upsertTask({
        id: taskId,
        botId: params.bot.id,
        sessionKey: params.sessionKey,
        chatType: params.chatType,
        threadId: params.threadId,
        agentId: params.agentId,
        status: result.ok ? 'success' : 'error',
        durationMs,
        createdAt: startedAt,
        errorSummary: result.error,
        promptPreview: `Task (${params.prompt.length} chars) · ${adapter.displayName}`
      })

      try {
        this.orca.panels.post('bridge.botRuntime', {
          id: params.bot.id,
          runtime: this.botManager.getRuntime(params.bot.id),
          stats
        })
      } catch {
        // Ignore
      }

      this.logs.info(
        'pipeline',
        `Task ${taskId.slice(0, 8)} ${result.ok ? 'succeeded' : 'failed'} in ${(durationMs / 1000).toFixed(1)}s (${adapter.id})`,
        params.bot.id
      )
    } catch (err) {
      const durationMs = Date.now() - startedAt
      const errMsg = err instanceof Error ? err.message : String(err)
      this.logs.error('pipeline', `Task execution threw: ${errMsg}`, params.bot.id)
      await this.botStore.recordTaskCompleted(params.bot.id, false, durationMs)
      await notifyUser(this.orca, `Feishu Bot "${params.bot.name}" — Error`, errMsg)

      const fallbackMsg = 'Sorry, an internal error occurred while running the agent.'
      try {
        if (streamMessageId) {
          await patchCardMessage(
            params.client,
            streamMessageId,
            buildReplyCard({
              title: `${params.bot.name} · Error`,
              body: fallbackMsg,
              status: 'error',
              footer: `${adapter.displayName} · ${(durationMs / 1000).toFixed(1)}s`
            })
          )
        } else {
          await sendTextReply(params.client, {
            chatId: params.chatId,
            replyToMessageId: params.replyToMessageId,
            replyInThread,
            text: fallbackMsg
          })
        }
      } catch {
        // Ignore secondary reply failure
      }

      this.upsertTask({
        id: taskId,
        botId: params.bot.id,
        sessionKey: params.sessionKey,
        chatType: params.chatType,
        threadId: params.threadId,
        agentId: params.agentId,
        status: 'error',
        durationMs,
        createdAt: startedAt,
        errorSummary: errMsg,
        promptPreview: `Task (${params.prompt.length} chars) · ${adapter.displayName}`
      })
    } finally {
      this.runningChats.delete(chatKey)
      clearTimeout(timeoutTimer)
      this.botManager.adjustActiveTasks(params.bot.id, -1)
    }
  }
}
