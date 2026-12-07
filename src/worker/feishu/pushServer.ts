import { createServer, type IncomingMessage, type Server, type ServerResponse } from 'node:http'
import { unlink, writeFile } from 'node:fs/promises'
import * as Lark from '@larksuiteoapi/node-sdk'
import type { BotConfig } from '../../shared/types'
import type { SessionStore } from '../session/sessionStore'
import type { BotStore } from '../store/botStore'
import type { LogStore } from '../store/logStore'
import type { FeishuBotManager } from './botManager'
import {
  isCardV2Disabled,
  normalizeMarkdownForV1,
  sendCardReply,
  sendTextReply
} from './cardBuilder'
import { resolveLarkDomain } from './testConnection'

/** Fixed loopback port so shell callers get a stable URL. Falls back to an ephemeral port. */
const DEFAULT_PUSH_PORT = 47821
const ENDPOINT_FILE = '/tmp/feishu-agent-bridge-push.json'
const MAX_BODY_BYTES = 256 * 1024

type PushFormat = 'text' | 'markdown'

interface PushInput {
  text: string
  format: PushFormat
  title?: string
  chatId?: string
  botId?: string
}

class PushError extends Error {
  readonly status: number

  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

function sendJson(res: ServerResponse, status: number, payload: Record<string, unknown>): void {
  res.statusCode = status
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.end(JSON.stringify(payload))
}

function readJsonBody(req: IncomingMessage): Promise<unknown> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = []
    let size = 0
    let settled = false
    const fail = (err: Error) => {
      if (settled) return
      settled = true
      reject(err)
    }
    req.on('data', (chunk: Buffer) => {
      size += chunk.length
      if (size > MAX_BODY_BYTES) {
        fail(new PushError(413, 'Request body is too large.'))
        req.destroy()
        return
      }
      chunks.push(chunk)
    })
    req.on('end', () => {
      if (settled) return
      settled = true
      if (size === 0) {
        resolve(undefined)
        return
      }
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString('utf8')))
      } catch {
        reject(new PushError(400, 'Request body must be valid JSON.'))
      }
    })
    req.on('error', (err) => fail(err instanceof Error ? err : new Error(String(err))))
  })
}

function validatePushInput(raw: unknown): PushInput {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    throw new PushError(400, 'Request body must be a JSON object.')
  }
  const obj = raw as Record<string, unknown>
  if (typeof obj.text !== 'string' || obj.text.trim().length === 0) {
    throw new PushError(400, '"text" is required and must be a non-empty string.')
  }
  const format = obj.format === undefined ? 'text' : obj.format
  if (format !== 'text' && format !== 'markdown') {
    throw new PushError(400, '"format" must be "text" or "markdown".')
  }
  const optionalString = (key: string): string | undefined => {
    const value = obj[key]
    if (value === undefined || value === null) return undefined
    if (typeof value !== 'string' || value.trim().length === 0) {
      throw new PushError(400, `"${key}" must be a non-empty string when provided.`)
    }
    return value
  }
  return {
    text: obj.text,
    format,
    title: optionalString('title'),
    chatId: optionalString('chatId'),
    botId: optionalString('botId')
  }
}

function buildMarkdownCard(text: string, title?: string): string {
  if (isCardV2Disabled()) {
    const card: Record<string, unknown> = {
      config: { wide_screen_mode: true },
      elements: [{ tag: 'markdown', content: normalizeMarkdownForV1(text) }]
    }
    if (title) {
      card.header = { template: 'blue', title: { tag: 'plain_text', content: title } }
    }
    return JSON.stringify(card)
  }

  const card: Record<string, unknown> = {
    schema: '2.0',
    config: { width_mode: 'fill', update_multi: true },
    body: { elements: [{ tag: 'markdown', content: text }] }
  }
  if (title) {
    card.header = { template: 'blue', title: { tag: 'plain_text', content: title } }
  }
  return JSON.stringify(card)
}

function listenOn(port: number, handler: (req: IncomingMessage, res: ServerResponse) => void): Promise<{
  server: Server
  port: number
}> {
  return new Promise((resolve, reject) => {
    const server = createServer(handler)
    const onError = (err: NodeJS.ErrnoException) => {
      server.off('listening', onListening)
      server.close(() => undefined)
      reject(err)
    }
    const onListening = () => {
      server.off('error', onError)
      const address = server.address()
      resolve({ server, port: typeof address === 'object' && address ? address.port : port })
    }
    server.once('error', onError)
    server.once('listening', onListening)
    server.listen(port, '127.0.0.1')
  })
}

/**
 * Loopback-only HTTP endpoint that lets local shell processes send messages as a
 * configured bot. It reuses the bot's stored app credentials and the existing
 * `im.v1.message.create` path; it never handles inbound Feishu events.
 */
export class PushServer {
  private readonly botStore: BotStore
  private readonly sessions: SessionStore
  private readonly botManager: FeishuBotManager
  private readonly logs: LogStore
  private server: Server | null = null
  private stopped = false

  constructor(params: {
    botStore: BotStore
    sessions: SessionStore
    botManager: FeishuBotManager
    logs: LogStore
  }) {
    this.botStore = params.botStore
    this.sessions = params.sessions
    this.botManager = params.botManager
    this.logs = params.logs
  }

  start(): void {
    if (this.server) return
    this.stopped = false
    void this.listen()
  }

  private async listen(): Promise<void> {
    let listening: { server: Server; port: number } | null = null
    try {
      listening = await listenOn(DEFAULT_PUSH_PORT, (req, res) => {
        void this.handle(req, res)
      })
    } catch (err) {
      if ((err as NodeJS.ErrnoException).code !== 'EADDRINUSE') {
        this.logs.error('push', `Failed to start push API: ${String(err)}`)
        return
      }
      this.logs.warn(
        'push',
        `Port ${DEFAULT_PUSH_PORT} is in use; starting push API on an ephemeral loopback port.`
      )
      try {
        listening = await listenOn(0, (req, res) => {
          void this.handle(req, res)
        })
      } catch (fallbackErr) {
        this.logs.error('push', `Failed to start push API: ${String(fallbackErr)}`)
        return
      }
    }

    if (this.stopped) {
      listening.server.close()
      return
    }
    this.server = listening.server
    const url = `http://127.0.0.1:${listening.port}/push`
    await writeFile(
      ENDPOINT_FILE,
      JSON.stringify({ url, port: listening.port, pid: process.pid }),
      { mode: 0o600 }
    ).catch(() => undefined)
    this.logs.info('push', `Push API listening on ${url}`)
  }

  private async handle(req: IncomingMessage, res: ServerResponse): Promise<void> {
    const path = (req.url ?? '').split('?')[0]
    if (path !== '/push') {
      sendJson(res, 404, { ok: false, error: 'Not found. Use POST /push.' })
      return
    }
    if (req.method !== 'POST') {
      res.setHeader('Allow', 'POST')
      sendJson(res, 405, { ok: false, error: 'Method not allowed. Use POST /push.' })
      return
    }

    try {
      const input = validatePushInput(await readJsonBody(req))
      const result = await this.deliver(input)
      sendJson(res, 200, { ok: true, ...result })
    } catch (err) {
      const status = err instanceof PushError ? err.status : 502
      const message = err instanceof Error ? err.message : String(err)
      this.logs.warn('push', `Push failed: ${message}`)
      sendJson(res, status, { ok: false, error: message })
    }
  }

  private resolveBot(botId?: string): BotConfig {
    if (botId) {
      const config = this.botStore.getConfig(botId)
      if (!config) throw new PushError(404, `Bot not found: ${botId}`)
      return config
    }
    const configs = this.botStore.listConfigs()
    const config = configs.find((c) => c.enabled) ?? configs[0]
    if (!config) throw new PushError(409, 'No bot is configured.')
    return config
  }

  private resolveChatId(botId: string, chatId?: string): string {
    if (chatId) return chatId
    const p2p = this.sessions
      .listByBot(botId)
      .filter((s) => s.chatType === 'p2p' && s.chatId)
    const target = p2p.find((s) => s.orcaSessionId) ?? p2p[0]
    if (!target) {
      throw new PushError(
        409,
        'No bound p2p chat for this bot. Send the bot a Feishu message first, or pass "chatId".'
      )
    }
    return target.chatId
  }

  private async resolveClient(bot: BotConfig): Promise<Lark.Client> {
    const connected = this.botManager.getClient(bot.id)
    if (connected) return connected
    const secrets = await this.botStore.getSecrets(bot.id)
    if (!secrets?.appSecret) {
      throw new PushError(409, `Bot "${bot.name}" has no stored App Secret.`)
    }
    return new Lark.Client({
      appId: bot.appId,
      appSecret: secrets.appSecret,
      domain: resolveLarkDomain(bot.domain),
      loggerLevel: Lark.LoggerLevel.error
    })
  }

  private async deliver(input: PushInput): Promise<{
    botId: string
    chatId: string
    messageId: string
    format: PushFormat
  }> {
    const bot = this.resolveBot(input.botId)
    const chatId = this.resolveChatId(bot.id, input.chatId)
    const client = await this.resolveClient(bot)
    const messageId =
      input.format === 'markdown'
        ? await sendCardReply(client, {
            chatId,
            cardJson: buildMarkdownCard(input.text, input.title),
            onWarn: (message) => this.logs.warn('push', message, bot.id)
          })
        : await sendTextReply(client, { chatId, text: input.text })

    if (!messageId) {
      throw new PushError(502, 'Feishu did not return a message_id.')
    }
    this.logs.info(
      'push',
      `Delivered ${input.format} message to ${chatId} (${messageId})`,
      bot.id
    )
    return { botId: bot.id, chatId, messageId, format: input.format }
  }

  async stop(): Promise<void> {
    this.stopped = true
    const server = this.server
    this.server = null
    if (server) {
      server.closeAllConnections()
      await new Promise<void>((resolve) => server.close(() => resolve()))
    }
    await unlink(ENDPOINT_FILE).catch(() => undefined)
  }
}