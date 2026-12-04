import * as Lark from '@larksuiteoapi/node-sdk'
import type { OrcaWorkerApi } from 'orca/worker'
import type { BotConfig, BotRuntimeStatus, FeishuChatType } from '../../shared/types'
import type { BotStore } from '../store/botStore'
import { notifyUser } from '../store/hostCall'
import type { LogStore } from '../store/logStore'
import { MessageDeduper } from './dedupe'
import {
  parseFeishuMessageEvent,
  type ParsedFeishuMessage,
  type RawFeishuMessageEvent
} from './messageParser'
import { resolveLarkDomain } from './testConnection'

export type CardActionPayload =
  | {
      botId: string
      action: 'approve' | 'reject'
      token: string
      operatorOpenId: string
      openMessageId?: string
    }
  | {
      botId: string
      action: 'followup'
      prompt: string
      chatId: string
      chatType: FeishuChatType
      threadId?: string
      operatorOpenId: string
      openMessageId?: string
    }
  | {
      botId: string
      action: 'fab_stop_task'
      sessionKey: string
      operatorOpenId: string
      openMessageId?: string
    }
  | {
      botId: string
      action: 'fab_switch_workspace'
      workspaceId: string
      operatorOpenId: string
      openMessageId?: string
    }

export interface CardActionResponse {
  toast?: { type: 'info' | 'success' | 'warning' | 'error'; content: string }
  card?: { type: 'raw'; data: Record<string, unknown> }
}

interface ManagedConnection {
  botId: string
  client: Lark.Client
  wsClient: Lark.WSClient
  stopped: boolean
  reconnectTimer?: ReturnType<typeof setTimeout>
}

export interface BotManagerHandlers {
  onMessage: (bot: BotConfig, client: Lark.Client, msg: ParsedFeishuMessage) => Promise<void>
  onCardAction: (
    bot: BotConfig,
    client: Lark.Client,
    payload: CardActionPayload
  ) => Promise<CardActionResponse>
  onRuntimeChange: (botId: string, runtime: BotRuntimeStatus) => void
}

const MAX_BACKOFF_MS = 60_000

export class FeishuBotManager {
  private readonly connections = new Map<string, ManagedConnection>()
  private readonly runtimes = new Map<string, BotRuntimeStatus>()
  private readonly deduper = new MessageDeduper()
  private readonly orca: OrcaWorkerApi
  private readonly botStore: BotStore
  private readonly logs: LogStore
  private readonly handlers: BotManagerHandlers

  constructor(
    orca: OrcaWorkerApi,
    botStore: BotStore,
    logs: LogStore,
    handlers: BotManagerHandlers
  ) {
    this.orca = orca
    this.botStore = botStore
    this.logs = logs
    this.handlers = handlers
  }

  getRuntime(botId: string): BotRuntimeStatus {
    let rt = this.runtimes.get(botId)
    if (!rt) {
      rt = { state: 'stopped', reconnectAttempt: 0, activeTasks: 0 }
      this.runtimes.set(botId, rt)
    }
    return rt
  }

  getClient(botId: string): Lark.Client | undefined {
    return this.connections.get(botId)?.client
  }

  adjustActiveTasks(botId: string, delta: number): void {
    const rt = this.getRuntime(botId)
    rt.activeTasks = Math.max(0, rt.activeTasks + delta)
    this.emitRuntime(botId, rt)
  }

  private emitRuntime(botId: string, rt: BotRuntimeStatus): void {
    this.runtimes.set(botId, { ...rt })
    this.handlers.onRuntimeChange(botId, { ...rt })
  }

  async startBot(botId: string): Promise<void> {
    await this.stopBot(botId)

    const config = this.botStore.getConfig(botId)
    if (!config || !config.enabled) {
      this.emitRuntime(botId, { state: 'stopped', reconnectAttempt: 0, activeTasks: 0 })
      return
    }

    const secrets = await this.botStore.getSecrets(botId)
    if (!secrets?.appSecret) {
      const errMsg = 'Missing App Secret in encrypted store'
      this.logs.error('feishu', errMsg, botId)
      this.emitRuntime(botId, {
        state: 'error',
        lastError: errMsg,
        reconnectAttempt: 0,
        activeTasks: 0
      })
      await notifyUser(this.orca, `Feishu Bot "${config.name}"`, errMsg)
      return
    }

    await this.connectWithRetry(botId, 0)
  }

  private async connectWithRetry(botId: string, attempt: number): Promise<void> {
    const config = this.botStore.getConfig(botId)
    if (!config || !config.enabled) return

    const secrets = await this.botStore.getSecrets(botId)
    if (!secrets?.appSecret) return

    const prevRt = this.getRuntime(botId)
    this.emitRuntime(botId, {
      ...prevRt,
      state: attempt === 0 ? 'connecting' : 'reconnecting',
      reconnectAttempt: attempt,
      lastError: attempt === 0 ? undefined : prevRt.lastError
    })

    const domain = resolveLarkDomain(config.domain)
    const client = new Lark.Client({
      appId: config.appId,
      appSecret: secrets.appSecret,
      domain,
      loggerLevel: Lark.LoggerLevel.error
    })

    const wsClient = new Lark.WSClient({
      appId: config.appId,
      appSecret: secrets.appSecret,
      domain,
      loggerLevel: Lark.LoggerLevel.warn,
      autoReconnect: true
    })

    const managed: ManagedConnection = {
      botId,
      client,
      wsClient,
      stopped: false
    }
    this.connections.set(botId, managed)

    const eventDispatcher = new Lark.EventDispatcher({
      verificationToken: secrets.verificationToken || '',
      encryptKey: secrets.encryptKey || ''
    }).register({
      'im.message.receive_v1': async (rawData: unknown) => {
        if (managed.stopped) return
        const latestCfg = this.botStore.getConfig(botId)
        if (!latestCfg || !latestCfg.enabled) return

        const parsed = parseFeishuMessageEvent(
          rawData as RawFeishuMessageEvent,
          latestCfg.botOpenId,
          latestCfg.name
        )
        if (!parsed) return
        if (!this.deduper.markIfNew(parsed.messageId)) {
          this.logs.info('feishu', `Duplicate message ignored (${parsed.messageId})`, botId)
          return
        }

        // Immediately ACK within 3s by dispatching business logic asynchronously
        void this.handlers.onMessage(latestCfg, client, parsed).catch((err) => {
          this.logs.error(
            'feishu',
            `Unhandled error processing message ${parsed.messageId}: ${String(err)}`,
            botId
          )
        })
      },
      // The bridge adds/removes a working reaction itself. Register no-op
      // handlers so the SDK does not warn about these events on every task.
      'im.message.reaction.created_v1': async () => {},
      'im.message.reaction.deleted_v1': async () => {},
      'card.action.trigger': async (rawData: unknown) => {
        if (managed.stopped) return {}
        const latestCfg = this.botStore.getConfig(botId)
        if (!latestCfg?.enabled) return {}

        const evt = rawData as {
          operator?: { open_id?: string }
          context?: { open_message_id?: string; open_chat_id?: string }
          action?: { value?: Record<string, unknown>; option?: string }
        }
        const val = evt?.action?.value
        if (!val || typeof val.action !== 'string') {
          return { toast: { type: 'warning', content: 'Invalid action payload' } }
        }

        try {
          if (val.action === 'fab_stop_task' && typeof val.sessionKey === 'string') {
            return await this.handlers.onCardAction(latestCfg, client, {
              botId,
              action: 'fab_stop_task',
              sessionKey: val.sessionKey,
              operatorOpenId: evt.operator?.open_id ?? '',
              openMessageId: evt.context?.open_message_id
            })
          }

          if (val.action === 'fab_switch_workspace') {
            const workspaceId =
              typeof evt.action?.option === 'string' && evt.action.option.trim()
                ? evt.action.option.trim()
                : typeof val.workspaceId === 'string'
                  ? val.workspaceId.trim()
                  : ''
            if (!workspaceId) {
              return { toast: { type: 'warning', content: '未选择有效工作区' } }
            }
            return await this.handlers.onCardAction(latestCfg, client, {
              botId,
              action: 'fab_switch_workspace',
              workspaceId,
              operatorOpenId: evt.operator?.open_id ?? '',
              openMessageId: evt.context?.open_message_id
            })
          }

          if (val.action === 'followup' && typeof val.prompt === 'string') {
            const chatId =
              typeof val.chatId === 'string' && val.chatId
                ? val.chatId
                : (evt.context?.open_chat_id ?? '')
            const chatType: FeishuChatType =
              val.chatType === 'topic' ? 'topic' : val.chatType === 'group' ? 'group' : 'p2p'
            return await this.handlers.onCardAction(latestCfg, client, {
              botId,
              action: 'followup',
              prompt: val.prompt,
              chatId,
              chatType,
              ...(typeof val.threadId === 'string' && val.threadId ? { threadId: val.threadId } : {}),
              operatorOpenId: evt.operator?.open_id ?? '',
              openMessageId: evt.context?.open_message_id
            })
          }

          if ((val.action !== 'approve' && val.action !== 'reject') || typeof val.token !== 'string') {
            return { toast: { type: 'warning', content: 'Invalid action payload' } }
          }

          return await this.handlers.onCardAction(latestCfg, client, {
            botId,
            action: val.action,
            token: val.token,
            operatorOpenId: evt.operator?.open_id ?? '',
            openMessageId: evt.context?.open_message_id
          })
        } catch (err) {
          this.logs.error('feishu', `Card action error: ${String(err)}`, botId)
          return { toast: { type: 'error', content: 'Action failed' } }
        }
      }
    })

    try {
      await wsClient.start({ eventDispatcher })
      if (managed.stopped) {
        this.safeCloseWs(wsClient)
        return
      }
      this.logs.info('feishu', `WebSocket connected for "${config.name}" (${config.domain})`, botId)
      this.emitRuntime(botId, {
        ...this.getRuntime(botId),
        state: 'connected',
        connectedAt: Date.now(),
        reconnectAttempt: 0,
        lastError: undefined
      })
    } catch (err) {
      if (managed.stopped) return
      const errMsg = err instanceof Error ? err.message : String(err)
      const isAuthErr =
        errMsg.includes('99991663') ||
        errMsg.includes('10003') ||
        errMsg.toLowerCase().includes('invalid') ||
        errMsg.toLowerCase().includes('secret')

      this.logs.error('feishu', `WebSocket connection failed: ${errMsg}`, botId)
      this.emitRuntime(botId, {
        ...this.getRuntime(botId),
        state: isAuthErr ? 'error' : 'reconnecting',
        lastError: errMsg,
        reconnectAttempt: attempt + 1
      })

      if (attempt === 0 || isAuthErr) {
        await notifyUser(
          this.orca,
          `Feishu Bot "${config.name}"`,
          isAuthErr ? `Credential error: ${errMsg}` : `Connection failed, retrying: ${errMsg}`
        )
      }

      if (!isAuthErr) {
        const delay = Math.min(MAX_BACKOFF_MS, 2000 * Math.pow(2, Math.min(attempt, 5)))
        managed.reconnectTimer = setTimeout(() => {
          if (!managed.stopped) {
            void this.connectWithRetry(botId, attempt + 1)
          }
        }, delay)
      }
    }
  }

  private safeCloseWs(wsClient: Lark.WSClient): void {
    try {
      const maybeCloseable = wsClient as unknown as { close?: (opts?: { force?: boolean }) => void }
      if (typeof maybeCloseable.close === 'function') {
        maybeCloseable.close({ force: true })
      }
    } catch {
      // Ignore close errors
    }
  }

  async stopBot(botId: string): Promise<void> {
    const existing = this.connections.get(botId)
    if (existing) {
      existing.stopped = true
      if (existing.reconnectTimer) {
        clearTimeout(existing.reconnectTimer)
      }
      this.safeCloseWs(existing.wsClient)
      this.connections.delete(botId)
    }
    this.emitRuntime(botId, {
      state: 'stopped',
      reconnectAttempt: 0,
      activeTasks: 0
    })
  }

  async syncAllEnabled(): Promise<void> {
    for (const cfg of this.botStore.listConfigs()) {
      if (cfg.enabled) {
        // Isolate each bot startup so one failure does not block others
        void this.startBot(cfg.id).catch((err) => {
          this.logs.error('feishu', `Auto-start failed: ${String(err)}`, cfg.id)
        })
      }
    }
  }

  async stopAll(): Promise<void> {
    const ids = Array.from(this.connections.keys())
    await Promise.all(ids.map((id) => this.stopBot(id)))
  }
}
