import { randomUUID } from 'node:crypto'
import type { OrcaWorkerApi } from 'orca/worker'
import {
  DEFAULT_TRIGGER_RULES,
  type BotConfig,
  type BotCreateInput,
  type BotSecretMask,
  type BotStats,
  type BotUpdateInput
} from '../../shared/types'
import { callHostWithRetry } from './hostCall'
import type { LogStore } from './logStore'

const BOTS_STORAGE_KEY = 'fab:bots:v1'
const STATS_STORAGE_KEY = 'fab:stats:v1'

export interface BotSecrets {
  appSecret: string
  verificationToken?: string
  encryptKey?: string
}

export function maskSecret(value: string | null | undefined): string {
  if (!value) return ''
  const trimmed = value.trim()
  if (trimmed.length <= 6) return '••••••'
  return `${trimmed.slice(0, 3)}••••••${trimmed.slice(-3)}`
}

export function todayDateString(): string {
  const d = new Date()
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function createEmptyStats(): BotStats {
  return {
    todayDate: todayDateString(),
    todayMessages: 0,
    totalTasks: 0,
    successTasks: 0,
    failedTasks: 0,
    avgDurationMs: 0
  }
}

export class BotStore {
  private bots = new Map<string, BotConfig>()
  private stats = new Map<string, BotStats>()
  private secretMasks = new Map<string, BotSecretMask>()
  private readonly orca: OrcaWorkerApi
  private readonly logs: LogStore

  constructor(orca: OrcaWorkerApi, logs: LogStore) {
    this.orca = orca
    this.logs = logs
  }

  private secretKey(botId: string, field: 'appSecret' | 'verificationToken' | 'encryptKey'): string {
    return `fab:bot:${botId}:${field}`
  }

  async load(): Promise<void> {
    if (this.orca.host.has('storage.get')) {
      try {
        const res = await callHostWithRetry(() =>
          this.orca.host.call('storage.get', { key: BOTS_STORAGE_KEY })
        )
        if (Array.isArray(res.value)) {
          for (const raw of res.value) {
            if (raw && typeof raw === 'object' && typeof (raw as unknown as BotConfig).id === 'string') {
              const cfg = raw as unknown as BotConfig
              this.bots.set(cfg.id, {
                ...cfg,
                model: cfg.model ?? '',
                triggers: { ...DEFAULT_TRIGGER_RULES, ...(cfg.triggers ?? {}) }
              })
            }
          }
        }
      } catch (err) {
        this.logs.error('store', `Failed to load bots from storage: ${String(err)}`)
      }

      try {
        const statsRes = await callHostWithRetry(() =>
          this.orca.host.call('storage.get', { key: STATS_STORAGE_KEY })
        )
        if (statsRes.value && typeof statsRes.value === 'object' && !Array.isArray(statsRes.value)) {
          const obj = statsRes.value as unknown as Record<string, BotStats>
          for (const [id, st] of Object.entries(obj)) {
            if (st && typeof st === 'object') {
              this.stats.set(id, this.rolloverStats(st))
            }
          }
        }
      } catch (err) {
        this.logs.warn('store', `Failed to load stats from storage: ${String(err)}`)
      }
    }

    for (const bot of this.bots.values()) {
      await this.refreshSecretMask(bot.id)
    }
  }

  private rolloverStats(st: BotStats): BotStats {
    const today = todayDateString()
    if (st.todayDate !== today) {
      return { ...st, todayDate: today, todayMessages: 0 }
    }
    return st
  }

  private async saveBots(): Promise<void> {
    if (!this.orca.host.has('storage.set')) return
    const list = JSON.parse(JSON.stringify(Array.from(this.bots.values())))
    await callHostWithRetry(() =>
      this.orca.host.call('storage.set', {
        key: BOTS_STORAGE_KEY,
        value: list as import('orca/worker').JsonValue
      })
    )
  }

  private async saveStats(): Promise<void> {
    if (!this.orca.host.has('storage.set')) return
    const obj: Record<string, BotStats> = {}
    for (const [id, st] of this.stats.entries()) {
      obj[id] = st
    }
    const cleanObj = JSON.parse(JSON.stringify(obj))
    await callHostWithRetry(() =>
      this.orca.host.call('storage.set', {
        key: STATS_STORAGE_KEY,
        value: cleanObj as import('orca/worker').JsonValue
      })
    )
  }

  listConfigs(): BotConfig[] {
    return Array.from(this.bots.values()).sort((a, b) => a.createdAt - b.createdAt)
  }

  getConfig(id: string): BotConfig | undefined {
    return this.bots.get(id)
  }

  getStats(id: string): BotStats {
    const existing = this.stats.get(id)
    if (!existing) {
      const fresh = createEmptyStats()
      this.stats.set(id, fresh)
      return fresh
    }
    const rolled = this.rolloverStats(existing)
    this.stats.set(id, rolled)
    return rolled
  }

  getSecretMask(id: string): BotSecretMask {
    return (
      this.secretMasks.get(id) ?? {
        hasAppSecret: false,
        appSecretMasked: '',
        hasVerificationToken: false,
        verificationTokenMasked: '',
        hasEncryptKey: false,
        encryptKeyMasked: ''
      }
    )
  }

  async getSecrets(botId: string): Promise<BotSecrets | null> {
    if (!this.orca.host.has('secrets.get')) return null
    const [appSecretRes, vtRes, ekRes] = await Promise.all([
      callHostWithRetry(() =>
        this.orca.host.call('secrets.get', { key: this.secretKey(botId, 'appSecret') })
      ),
      callHostWithRetry(() =>
        this.orca.host.call('secrets.get', { key: this.secretKey(botId, 'verificationToken') })
      ),
      callHostWithRetry(() =>
        this.orca.host.call('secrets.get', { key: this.secretKey(botId, 'encryptKey') })
      )
    ])

    const appSecret = appSecretRes.value ?? ''
    if (!appSecret) return null

    this.logs.registerSecret(appSecret)
    if (vtRes.value) this.logs.registerSecret(vtRes.value)
    if (ekRes.value) this.logs.registerSecret(ekRes.value)

    return {
      appSecret,
      verificationToken: vtRes.value ?? undefined,
      encryptKey: ekRes.value ?? undefined
    }
  }

  async refreshSecretMask(botId: string): Promise<BotSecretMask> {
    if (!this.orca.host.has('secrets.get')) {
      return this.getSecretMask(botId)
    }
    try {
      const [appSecretRes, vtRes, ekRes] = await Promise.all([
        callHostWithRetry(() =>
          this.orca.host.call('secrets.get', { key: this.secretKey(botId, 'appSecret') })
        ),
        callHostWithRetry(() =>
          this.orca.host.call('secrets.get', { key: this.secretKey(botId, 'verificationToken') })
        ),
        callHostWithRetry(() =>
          this.orca.host.call('secrets.get', { key: this.secretKey(botId, 'encryptKey') })
        )
      ])
      if (appSecretRes.value) this.logs.registerSecret(appSecretRes.value)
      if (vtRes.value) this.logs.registerSecret(vtRes.value)
      if (ekRes.value) this.logs.registerSecret(ekRes.value)

      const mask: BotSecretMask = {
        hasAppSecret: Boolean(appSecretRes.value),
        appSecretMasked: maskSecret(appSecretRes.value),
        hasVerificationToken: Boolean(vtRes.value),
        verificationTokenMasked: maskSecret(vtRes.value),
        hasEncryptKey: Boolean(ekRes.value),
        encryptKeyMasked: maskSecret(ekRes.value)
      }
      this.secretMasks.set(botId, mask)
      return mask
    } catch {
      return this.getSecretMask(botId)
    }
  }

  private async writeSecret(
    botId: string,
    field: 'appSecret' | 'verificationToken' | 'encryptKey',
    value: string | undefined
  ): Promise<void> {
    if (value === undefined) return
    const key = this.secretKey(botId, field)
    if (value.trim().length === 0) {
      if (this.orca.host.has('secrets.delete')) {
        await callHostWithRetry(() => this.orca.host.call('secrets.delete', { key }))
      }
      return
    }
    this.logs.registerSecret(value)
    if (!this.orca.host.has('secrets.set')) {
      throw Object.assign(new Error('Host does not support secrets.set'), { code: 'unavailable' })
    }
    await callHostWithRetry(() =>
      this.orca.host.call('secrets.set', { key, value: value.trim() })
    )
  }

  async create(input: BotCreateInput): Promise<BotConfig> {
    const now = Date.now()
    const id = randomUUID()
    const config: BotConfig = {
      id,
      name: input.name,
      description: input.description ?? '',
      avatarDataUri: input.avatarDataUri,
      botOpenId: input.botOpenId,
      domain: input.domain,
      appId: input.appId,
      enabled: input.enabled ?? false,
      systemPrompt: input.systemPrompt ?? '',
      agentId: input.agentId ?? '',
      model: input.model ?? '',
      cwd: input.cwd ?? '',
      triggers: { ...DEFAULT_TRIGGER_RULES, ...(input.triggers ?? {}) },
      replyStyle: input.replyStyle ?? 'stream',
      safetyMode: input.safetyMode ?? 'confirm',
      timeoutSec: input.timeoutSec ?? 120,
      maxConcurrency: input.maxConcurrency ?? 2,
      maxHistoryTurns: input.maxHistoryTurns ?? 10,
      createdAt: now,
      updatedAt: now
    }

    await this.writeSecret(id, 'appSecret', input.appSecret)
    if (input.verificationToken) {
      await this.writeSecret(id, 'verificationToken', input.verificationToken)
    }
    if (input.encryptKey) {
      await this.writeSecret(id, 'encryptKey', input.encryptKey)
    }

    this.bots.set(id, config)
    this.stats.set(id, createEmptyStats())
    await Promise.all([this.saveBots(), this.saveStats(), this.refreshSecretMask(id)])
    return config
  }

  async update(input: BotUpdateInput): Promise<BotConfig> {
    const existing = this.bots.get(input.id)
    if (!existing) {
      throw Object.assign(new Error(`Bot not found: ${input.id}`), { code: 'invalid_params' })
    }

    const updated: BotConfig = {
      ...existing,
      name: input.name ?? existing.name,
      description: input.description ?? existing.description,
      avatarDataUri: input.avatarDataUri !== undefined ? input.avatarDataUri : existing.avatarDataUri,
      botOpenId: input.botOpenId !== undefined ? input.botOpenId : existing.botOpenId,
      domain: input.domain ?? existing.domain,
      appId: input.appId ?? existing.appId,
      enabled: input.enabled ?? existing.enabled,
      systemPrompt: input.systemPrompt ?? existing.systemPrompt,
      agentId: input.agentId ?? existing.agentId,
      model: input.model !== undefined ? input.model : existing.model,
      cwd: input.cwd ?? existing.cwd,
      triggers: input.triggers
        ? { ...existing.triggers, ...input.triggers }
        : existing.triggers,
      replyStyle: input.replyStyle ?? existing.replyStyle,
      safetyMode: input.safetyMode ?? existing.safetyMode,
      timeoutSec: input.timeoutSec ?? existing.timeoutSec,
      maxConcurrency: input.maxConcurrency ?? existing.maxConcurrency,
      maxHistoryTurns: input.maxHistoryTurns ?? existing.maxHistoryTurns,
      updatedAt: Date.now()
    }

    if (input.appSecret && input.appSecret.trim().length > 0) {
      await this.writeSecret(input.id, 'appSecret', input.appSecret)
    }
    if (input.verificationToken !== undefined) {
      await this.writeSecret(input.id, 'verificationToken', input.verificationToken)
    }
    if (input.encryptKey !== undefined) {
      await this.writeSecret(input.id, 'encryptKey', input.encryptKey)
    }

    this.bots.set(input.id, updated)
    await Promise.all([this.saveBots(), this.refreshSecretMask(input.id)])
    return updated
  }

  async delete(id: string): Promise<void> {
    this.bots.delete(id)
    this.stats.delete(id)
    this.secretMasks.delete(id)
    if (this.orca.host.has('secrets.delete')) {
      await Promise.all([
        callHostWithRetry(() =>
          this.orca.host.call('secrets.delete', { key: this.secretKey(id, 'appSecret') })
        ).catch(() => undefined),
        callHostWithRetry(() =>
          this.orca.host.call('secrets.delete', { key: this.secretKey(id, 'verificationToken') })
        ).catch(() => undefined),
        callHostWithRetry(() =>
          this.orca.host.call('secrets.delete', { key: this.secretKey(id, 'encryptKey') })
        ).catch(() => undefined)
      ])
    }
    await Promise.all([this.saveBots(), this.saveStats()])
  }

  async recordMessageReceived(botId: string): Promise<BotStats> {
    const st = this.getStats(botId)
    st.todayMessages += 1
    this.stats.set(botId, st)
    await this.saveStats().catch(() => undefined)
    return st
  }

  async recordTaskCompleted(botId: string, ok: boolean, durationMs: number): Promise<BotStats> {
    const st = this.getStats(botId)
    const prevTotal = st.totalTasks
    st.totalTasks += 1
    if (ok) st.successTasks += 1
    else st.failedTasks += 1
    st.avgDurationMs = Math.round((st.avgDurationMs * prevTotal + durationMs) / st.totalTasks)
    this.stats.set(botId, st)
    await this.saveStats().catch(() => undefined)
    return st
  }
}
