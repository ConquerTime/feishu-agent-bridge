import { useEffect, useMemo, useRef, useState } from 'preact/hooks'
import '../shared/protocol'
import {
  DEFAULT_TASK_TIMEOUT_SEC,
  MAX_TASK_TIMEOUT_SEC,
  MIN_TASK_TIMEOUT_SEC,
  type BotConnectionState,
  type BotCreateInput,
  type BotUpdateInput,
  type BotView,
  type BridgeSnapshot,
  type FeishuChatType,
  type FeishuDomain,
  type LogLevel,
  type ReplyFormat,
  type ReplyStyle,
  type SafetyMode,
  type SessionRecord,
  type TestConnectionResult
} from '../shared/types'
import { detectInitialLocale, getDictionary, type Locale } from './i18n'
import { SessionTarget } from './components/SessionTarget'
import { AddBotWizard } from './components/AddBotWizard'
import { CheckboxRow } from './components/CheckboxRow'
import { BotStrokeIcon } from './components/Icons'
import { ScrollRow } from './components/ScrollRow'
import { requestWorker } from './rpc'

type DetailTab = 'overview' | 'rules' | 'agent' | 'sessions' | 'logs'

function parseIdList(raw: string): string[] {
  return raw
    .split(/[\n,]+/)
    .map((s) => s.trim())
    .filter((s, idx, arr) => s.length > 0 && arr.indexOf(s) === idx)
}

function formatIdList(list: string[]): string {
  return list.join('\n')
}

function statusLabel(state: BotConnectionState, t: ReturnType<typeof getDictionary>): string {
  switch (state) {
    case 'connected':
      return t.statusConnected
    case 'connecting':
      return t.statusConnecting
    case 'reconnecting':
      return t.statusReconnecting
    case 'error':
      return t.statusError
    default:
      return t.statusStopped
  }
}

function chatTypeLabel(chatType: FeishuChatType, t: ReturnType<typeof getDictionary>): string {
  switch (chatType) {
    case 'topic':
      return t.chatTypeTopic
    case 'group':
      return t.chatTypeGroup
    default:
      return t.chatTypeP2P
  }
}

function chatTypeBadgeClass(chatType: FeishuChatType): string {
  if (chatType === 'topic') return 'fab-badge fab-badge-topic'
  if (chatType === 'group') return 'fab-badge fab-badge-group'
  return 'fab-badge'
}

function sessionPrimaryTitle(sess: SessionRecord): string {
  if (sess.chatType === 'topic') {
    if (sess.threadId) return sess.threadId
    const parts = sess.sessionKey.split(':')
    return parts[2] || sess.sessionKey
  }
  if (sess.chatType === 'group') {
    return sess.chatId || sess.sessionKey
  }
  return sess.senderOpenId || sess.chatId || sess.sessionKey
}

export function App() {
  const [locale, setLocale] = useState<Locale>(detectInitialLocale)
  const t = useMemo(() => getDictionary(locale), [locale])

  const [snapshot, setSnapshot] = useState<BridgeSnapshot | null>(null)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [selectedBotId, setSelectedBotId] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState<DetailTab>('overview')
  const [showWizard, setShowWizard] = useState(false)
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null)
  const [confirmClearSessions, setConfirmClearSessions] = useState<{
    botId: string
    sessionKey?: string
  } | null>(null)
  const [toast, setToast] = useState('')
  const [logFilter, setLogFilter] = useState<'all' | LogLevel>('all')
  const [sessionFilter, setSessionFilter] = useState<'all' | FeishuChatType>('all')

  // Editable draft for the currently selected bot
  const [draftName, setDraftName] = useState('')
  const [draftDesc, setDraftDesc] = useState('')
  const [draftDomain, setDraftDomain] = useState<FeishuDomain>('feishu')
  const [draftAppId, setDraftAppId] = useState('')
  const [draftAppSecret, setDraftAppSecret] = useState('')
  const [draftVerificationToken, setDraftVerificationToken] = useState('')
  const [draftEncryptKey, setDraftEncryptKey] = useState('')
  const [draftSystemPrompt, setDraftSystemPrompt] = useState('')
  const [draftAgentId, setDraftAgentId] = useState('')
  const [draftModel, setDraftModel] = useState('')
  const [draftEnvironment, setDraftEnvironment] = useState('local')
  const [draftWorkspaceId, setDraftWorkspaceId] = useState('')
  const [draftCwd, setDraftCwd] = useState('')
  const [draftContextDir, setDraftContextDir] = useState('')
  const [draftReplyAllP2P, setDraftReplyAllP2P] = useState(true)
  const [draftGroupMention, setDraftGroupMention] = useState(true)
  const [draftWhitelistOnly, setDraftWhitelistOnly] = useState(true)
  const [draftAllowUsers, setDraftAllowUsers] = useState('')
  const [draftAllowChats, setDraftAllowChats] = useState('')
  const [draftDenyUsers, setDraftDenyUsers] = useState('')
  const [draftDenyChats, setDraftDenyChats] = useState('')
  const [draftAdminUsers, setDraftAdminUsers] = useState('')
  const [draftReplyFormat, setDraftReplyFormat] = useState<ReplyFormat>('card')
  const [draftReactionEnabled, setDraftReactionEnabled] = useState(true)
  const [draftReplyStyle, setDraftReplyStyle] = useState<ReplyStyle>('stream')
  const [draftSafetyMode, setDraftSafetyMode] = useState<SafetyMode>('confirm')
  const [draftTimeoutSec, setDraftTimeoutSec] = useState(DEFAULT_TASK_TIMEOUT_SEC)
  const [draftMaxConcurrency, setDraftMaxConcurrency] = useState(2)
  const [draftMaxHistoryTurns, setDraftMaxHistoryTurns] = useState(10)
  const [draftProactiveAlerts, setDraftProactiveAlerts] = useState(true)
  const [draftAutoFetchThreadContext, setDraftAutoFetchThreadContext] = useState(true)
  const [draftAutoArtifactOnLongReply, setDraftAutoArtifactOnLongReply] = useState(true)

  const [saving, setSaving] = useState(false)
  const [refreshingAgents, setRefreshingAgents] = useState(false)
  const [testingBot, setTestingBot] = useState(false)
  const [botTestResult, setBotTestResult] = useState<TestConnectionResult | null>(null)
  const [saveError, setSaveError] = useState('')

  const logBoxRef = useRef<HTMLDivElement | null>(null)

  const showToast = (msg: string) => {
    setToast(msg)
    setTimeout(() => {
      setToast((prev) => (prev === msg ? '' : prev))
    }, 2400)
  }

  const selectedBot: BotView | null = useMemo(() => {
    if (!snapshot || snapshot.bots.length === 0) return null
    return snapshot.bots.find((b) => b.config.id === selectedBotId) ?? snapshot.bots[0] ?? null
  }, [snapshot, selectedBotId])

  useEffect(() => {
    if (!selectedBot) return
    const c = selectedBot.config
    setDraftName(c.name)
    setDraftDesc(c.description)
    setDraftDomain(c.domain)
    setDraftAppId(c.appId)
    setDraftAppSecret('')
    setDraftVerificationToken('')
    setDraftEncryptKey('')
    setDraftSystemPrompt(c.systemPrompt)
    setDraftAgentId(c.agentId)
    setDraftModel(c.model ?? '')
    setDraftEnvironment(c.environment || 'local')
    setDraftWorkspaceId(c.workspaceId ?? '')
    setDraftCwd(c.cwd)
    setDraftContextDir(c.contextDir ?? '')
    setDraftReplyAllP2P(c.triggers.replyAllP2P)
    setDraftGroupMention(c.triggers.groupRequireMention)
    setDraftWhitelistOnly(c.triggers.whitelistOnly)
    setDraftAllowUsers(formatIdList(c.triggers.allowUsers))
    setDraftAllowChats(formatIdList(c.triggers.allowChats))
    setDraftDenyUsers(formatIdList(c.triggers.denyUsers))
    setDraftDenyChats(formatIdList(c.triggers.denyChats))
    setDraftAdminUsers(formatIdList(c.triggers.adminUsers))
    setDraftReplyFormat(c.replyFormat ?? 'card')
    setDraftReactionEnabled(c.reactionEnabled ?? true)
    setDraftReplyStyle(c.replyStyle)
    setDraftSafetyMode(c.safetyMode)
    setDraftTimeoutSec(c.timeoutSec)
    setDraftMaxConcurrency(c.maxConcurrency)
    setDraftMaxHistoryTurns(c.maxHistoryTurns)
    setDraftProactiveAlerts(c.proactiveAlerts ?? true)
    setDraftAutoFetchThreadContext(c.autoFetchThreadContext ?? true)
    setDraftAutoArtifactOnLongReply(c.autoArtifactOnLongReply ?? true)
    setBotTestResult(null)
    setSaveError('')
  }, [selectedBot?.config.id, selectedBot?.config.updatedAt])

  const isDirty = useMemo(() => {
    if (!selectedBot) return false
    const c = selectedBot.config
    return (
      draftName !== c.name ||
      draftDesc !== c.description ||
      draftDomain !== c.domain ||
      draftAppId !== c.appId ||
      draftAppSecret.length > 0 ||
      draftVerificationToken.length > 0 ||
      draftEncryptKey.length > 0 ||
      draftSystemPrompt !== c.systemPrompt ||
      draftAgentId !== c.agentId ||
      draftModel !== (c.model ?? '') ||
      draftEnvironment !== (c.environment || 'local') ||
      draftWorkspaceId !== (c.workspaceId ?? '') ||
      draftCwd !== c.cwd ||
      draftContextDir !== (c.contextDir ?? '') ||
      draftReplyAllP2P !== c.triggers.replyAllP2P ||
      draftGroupMention !== c.triggers.groupRequireMention ||
      draftWhitelistOnly !== c.triggers.whitelistOnly ||
      draftAllowUsers !== formatIdList(c.triggers.allowUsers) ||
      draftAllowChats !== formatIdList(c.triggers.allowChats) ||
      draftDenyUsers !== formatIdList(c.triggers.denyUsers) ||
      draftDenyChats !== formatIdList(c.triggers.denyChats) ||
      draftAdminUsers !== formatIdList(c.triggers.adminUsers) ||
      draftReplyFormat !== (c.replyFormat ?? 'card') ||
      draftReactionEnabled !== (c.reactionEnabled ?? true) ||
      draftReplyStyle !== c.replyStyle ||
      draftSafetyMode !== c.safetyMode ||
      draftTimeoutSec !== c.timeoutSec ||
      draftMaxConcurrency !== c.maxConcurrency ||
      draftMaxHistoryTurns !== c.maxHistoryTurns ||
      draftProactiveAlerts !== (c.proactiveAlerts ?? true) ||
      draftAutoFetchThreadContext !== (c.autoFetchThreadContext ?? true) ||
      draftAutoArtifactOnLongReply !== (c.autoArtifactOnLongReply ?? true)
    )
  }, [
    selectedBot,
    draftName,
    draftDesc,
    draftDomain,
    draftAppId,
    draftAppSecret,
    draftVerificationToken,
    draftEncryptKey,
    draftSystemPrompt,
    draftAgentId,
    draftModel,
    draftEnvironment,
    draftWorkspaceId,
    draftCwd,
    draftContextDir,
    draftReplyAllP2P,
    draftGroupMention,
    draftWhitelistOnly,
    draftAllowUsers,
    draftAllowChats,
    draftDenyUsers,
    draftDenyChats,
    draftAdminUsers,
    draftReplyFormat,
    draftReactionEnabled,
    draftReplyStyle,
    draftSafetyMode,
    draftTimeoutSec,
    draftMaxConcurrency,
    draftMaxHistoryTurns,
    draftProactiveAlerts,
    draftAutoFetchThreadContext,
    draftAutoArtifactOnLongReply
  ])

  useEffect(() => {
    let mounted = true

    const load = async () => {
      try {
        setLoading(true)
        const data = await requestWorker('bridge.getState', undefined)
        if (!mounted) return
        setSnapshot(data)
        if (data.bots.length > 0) {
          setSelectedBotId((prev) => prev ?? data.bots[0]!.config.id)
        }
        setLoadError('')
      } catch (err) {
        if (!mounted) return
        setLoadError(err instanceof Error ? err.message : String(err))
      } finally {
        if (mounted) setLoading(false)
      }
    }

    void load()

    if (!window.orca?.plugin) return

    const disposables = [
      window.orca.plugin.on('bridge.botUpdated', ({ bot }) => {
        setSnapshot((prev) => {
          if (!prev) return prev
          const exists = prev.bots.some((b) => b.config.id === bot.config.id)
          const bots = exists
            ? prev.bots.map((b) => (b.config.id === bot.config.id ? bot : b))
            : [...prev.bots, bot]
          return { ...prev, bots }
        })
      }),
      window.orca.plugin.on('bridge.botDeleted', ({ id }) => {
        setSnapshot((prev) => {
          if (!prev) return prev
          return {
            ...prev,
            bots: prev.bots.filter((b) => b.config.id !== id),
            sessions: prev.sessions.filter((s) => s.botId !== id),
            recentTasks: prev.recentTasks.filter((item) => item.botId !== id)
          }
        })
      }),
      window.orca.plugin.on('bridge.botRuntime', ({ id, runtime, stats }) => {
        setSnapshot((prev) => {
          if (!prev) return prev
          return {
            ...prev,
            bots: prev.bots.map((b) => (b.config.id === id ? { ...b, runtime, stats } : b))
          }
        })
      }),
      window.orca.plugin.on('bridge.log', ({ entry }) => {
        setSnapshot((prev) => {
          if (!prev) return prev
          const next = [...prev.logs, entry].slice(-300)
          return { ...prev, logs: next }
        })
      }),
      window.orca.plugin.on('bridge.taskUpdated', ({ task }) => {
        setSnapshot((prev) => {
          if (!prev) return prev
          const others = prev.recentTasks.filter((item) => item.id !== task.id)
          return { ...prev, recentTasks: [task, ...others].slice(0, 50) }
        })
      }),
      window.orca.plugin.on('bridge.sessionsUpdated', ({ botId, sessions }) => {
        setSnapshot((prev) => {
          if (!prev) return prev
          const others = prev.sessions.filter((s) => s.botId !== botId)
          return { ...prev, sessions: [...sessions, ...others] }
        })
      }),
      window.orca.plugin.on('bridge.agentsUpdated', ({ agents }) => {
        setSnapshot((prev) => (prev ? { ...prev, agents } : prev))
      })
    ]

    return () => {
      mounted = false
      for (const d of disposables) d.dispose()
    }
  }, [])

  const handleSaveBotRef = useRef<() => Promise<void>>(async () => undefined)

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShowWizard(false)
        setConfirmDeleteId(null)
        setConfirmClearSessions(null)
      } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') {
        e.preventDefault()
        if (selectedBot && isDirty && !saving) {
          void handleSaveBotRef.current()
        }
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [selectedBot, isDirty, saving])

  useEffect(() => {
    if (activeTab === 'logs' && logBoxRef.current) {
      logBoxRef.current.scrollTop = logBoxRef.current.scrollHeight
    }
  }, [activeTab, snapshot?.logs.length])

  const handleCreateBot = async (input: BotCreateInput) => {
    const { bot } = await requestWorker('bots.create', input)
    setSelectedBotId(bot.config.id)
    showToast(t.savedToast)
  }

  const handleSaveBot = async () => {
    if (!selectedBot) return
    if (!draftName.trim() || !draftAppId.trim()) {
      setSaveError(t.errRequired)
      return
    }
    setSaveError('')
    setSaving(true)
    try {
      const payload: BotUpdateInput = {
        id: selectedBot.config.id,
        name: draftName.trim(),
        description: draftDesc.trim(),
        domain: draftDomain,
        appId: draftAppId.trim(),
        appSecret: draftAppSecret.trim() || undefined,
        verificationToken: draftVerificationToken.trim() || undefined,
        encryptKey: draftEncryptKey.trim() || undefined,
        systemPrompt: draftSystemPrompt,
        agentId: draftAgentId,
        model: draftModel.trim(),
        environment: draftEnvironment || 'local',
        workspaceId: draftWorkspaceId,
        cwd: draftWorkspaceId ? (selectedWorkspace?.path ?? draftCwd.trim()) : '',
        contextDir: draftContextDir.trim(),
        triggers: {
          replyAllP2P: draftReplyAllP2P,
          groupRequireMention: draftGroupMention,
          whitelistOnly: draftWhitelistOnly,
          allowUsers: parseIdList(draftAllowUsers),
          allowChats: parseIdList(draftAllowChats),
          denyUsers: parseIdList(draftDenyUsers),
          denyChats: parseIdList(draftDenyChats),
          adminUsers: parseIdList(draftAdminUsers)
        },
        replyFormat: draftReplyFormat,
        reactionEnabled: draftReactionEnabled,
        replyStyle: draftReplyStyle,
        safetyMode: draftSafetyMode,
        timeoutSec: Math.min(
          MAX_TASK_TIMEOUT_SEC,
          Math.max(MIN_TASK_TIMEOUT_SEC, Number(draftTimeoutSec) || DEFAULT_TASK_TIMEOUT_SEC)
        ),
        maxConcurrency: Math.min(10, Math.max(1, Number(draftMaxConcurrency) || 2)),
        maxHistoryTurns: Math.min(50, Math.max(1, Number(draftMaxHistoryTurns) || 10)),
        proactiveAlerts: draftProactiveAlerts,
        autoFetchThreadContext: draftAutoFetchThreadContext,
        autoArtifactOnLongReply: draftAutoArtifactOnLongReply
      }
      await requestWorker('bots.update', payload)
      setDraftAppSecret('')
      setDraftVerificationToken('')
      setDraftEncryptKey('')
      showToast(t.savedToast)
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : String(err))
    } finally {
      setSaving(false)
    }
  }
  handleSaveBotRef.current = handleSaveBot

  const handleToggleBot = async (bot: BotView, e?: Event) => {
    e?.stopPropagation()
    try {
      await requestWorker('bots.toggle', {
        id: bot.config.id,
        enabled: !bot.config.enabled
      })
    } catch (err) {
      showToast(err instanceof Error ? err.message : String(err))
    }
  }

  const handleRefreshAgents = async () => {
    setRefreshingAgents(true)
    try {
      const { agents } = await requestWorker('agents.refresh', undefined)
      setSnapshot((prev) => (prev ? { ...prev, agents } : prev))
    } catch (err) {
      showToast(err instanceof Error ? err.message : String(err))
    } finally {
      setRefreshingAgents(false)
    }
  }

  const handleTestSelectedBot = async () => {
    if (!selectedBot) return
    setTestingBot(true)
    setBotTestResult(null)
    try {
      const res = await requestWorker('bots.testConnection', {
        domain: draftDomain,
        appId: draftAppId.trim(),
        appSecret: draftAppSecret.trim() || undefined,
        botId: selectedBot.config.id
      })
      setBotTestResult(res)
    } catch (err) {
      setBotTestResult({ ok: false, error: err instanceof Error ? err.message : String(err) })
    } finally {
      setTestingBot(false)
    }
  }

  const handleConfirmDelete = async () => {
    if (!confirmDeleteId) return
    try {
      await requestWorker('bots.delete', { id: confirmDeleteId })
      if (selectedBotId === confirmDeleteId) setSelectedBotId(null)
      setConfirmDeleteId(null)
    } catch (err) {
      showToast(err instanceof Error ? err.message : String(err))
    }
  }

  const handleConfirmClearSessions = async () => {
    if (!confirmClearSessions) return
    try {
      await requestWorker('sessions.clear', confirmClearSessions)
      setConfirmClearSessions(null)
      showToast(t.savedToast)
    } catch (err) {
      showToast(err instanceof Error ? err.message : String(err))
    }
  }

  const missingCapabilities = useMemo(() => {
    const caps = snapshot?.capabilities
    if (!caps) return []
    const missing: string[] = []
    if (!caps.hasStorage) missing.push('storage:own')
    if (!caps.hasSecrets) missing.push('secrets:own')
    if (!caps.hasNotifications) missing.push('notifications:show')
    if (!caps.hasWorkspaceRead) missing.push('workspace:read')
    return missing
  }, [snapshot?.capabilities])

  const envWorkspaces = useMemo(() => {
    if (!snapshot) return []
    const targetEnv = draftEnvironment || 'local'
    return snapshot.workspaces.filter((w) => (w.environment || 'local') === targetEnv)
  }, [snapshot, draftEnvironment])

  const selectedWorkspace = useMemo(() => {
    if (!snapshot) return undefined
    const wanted = draftWorkspaceId || (draftEnvironment === 'local' ? snapshot.defaultWorkspaceId : '')
    return envWorkspaces.find((w) => w.id === wanted) ?? snapshot.workspaces.find((w) => w.id === wanted)
  }, [snapshot, envWorkspaces, draftEnvironment, draftWorkspaceId])

  const effectiveAgentId = draftAgentId || selectedWorkspace?.defaultAgentId || ''
  const agentDisplayName = (id: string): string =>
    snapshot?.agents.find((a) => a.id === id)?.displayName ?? id
  const selectedAgentInfo = useMemo(() => {
    if (!snapshot || !effectiveAgentId) return undefined
    return snapshot.agents.find((a) => a.id === effectiveAgentId)
  }, [snapshot, effectiveAgentId])

  const botSessions = useMemo(() => {
    if (!snapshot || !selectedBot) return []
    return snapshot.sessions.filter((s) => s.botId === selectedBot.config.id)
  }, [snapshot, selectedBot])

  const sessionCounts = useMemo(() => {
    const counts = { all: botSessions.length, p2p: 0, group: 0, topic: 0 }
    for (const s of botSessions) {
      if (s.chatType === 'topic') counts.topic += 1
      else if (s.chatType === 'group') counts.group += 1
      else counts.p2p += 1
    }
    return counts
  }, [botSessions])

  const filteredSessions = useMemo(() => {
    if (sessionFilter === 'all') return botSessions
    return botSessions.filter((s) => s.chatType === sessionFilter)
  }, [botSessions, sessionFilter])

  const botTasks = useMemo(() => {
    if (!snapshot || !selectedBot) return []
    return snapshot.recentTasks.filter((x) => x.botId === selectedBot.config.id).slice(0, 10)
  }, [snapshot, selectedBot])

  const filteredLogs = useMemo(() => {
    if (!snapshot) return []
    return snapshot.logs.filter((entry) => {
      if (selectedBot && entry.botId && entry.botId !== selectedBot.config.id) return false
      if (logFilter !== 'all' && entry.level !== logFilter) return false
      return true
    })
  }, [snapshot, selectedBot, logFilter])

  const copyLogs = async () => {
    const text = filteredLogs
      .map(
        (l) =>
          `[${new Date(l.timestamp).toLocaleTimeString()}][${l.level}][${l.scope}] ${l.message}`
      )
      .join('\n')
    try {
      await navigator.clipboard.writeText(text)
      showToast(t.logsCopied)
    } catch {
      showToast('Clipboard unavailable')
    }
  }

  return (
    <div class="fab-shell">
      <header class="fab-topbar">
        <div class="fab-brand">
          <span class="fab-brand-icon-wrap">
            <img src="./icon.png" width="24" height="24" alt="" />
          </span>
          <div class="fab-brand-title">{t.appTitle}</div>
        </div>
        <div class="fab-topbar-actions">
          <button
            type="button"
            class="fab-btn fab-btn-sm"
            onClick={() => setLocale((l) => (l === 'zh' ? 'en' : 'zh'))}
            title="Switch Language"
          >
            {locale === 'zh' ? 'EN' : '中文'}
          </button>
          <button
            type="button"
            class="fab-btn fab-btn-primary fab-btn-sm"
            onClick={() => setShowWizard(true)}
          >
            + {t.addBot}
          </button>
        </div>
      </header>

      {(snapshot?.capabilities.secretsProtection === 'unavailable' ||
        missingCapabilities.length > 0) && (
        <div class="fab-alert fab-alert-danger" style="margin: 8px 16px 0;">
          <strong>{t.capabilityWarningTitle}: </strong>
          {snapshot?.capabilities.secretsProtection === 'unavailable' && (
            <span>{t.secretsUnavailable} </span>
          )}
          {missingCapabilities.length > 0 && (
            <span>
              {t.missingCapsPrefix} {missingCapabilities.join(', ')}
            </span>
          )}
        </div>
      )}

      {loading && (
        <div style="padding: 20px; display: flex; flex-direction: column; gap: 12px;">
          <div class="fab-skeleton" style="width: 40%; height: 22px;" />
          <div class="fab-skeleton" style="width: 100%; height: 80px;" />
          <div class="fab-skeleton" style="width: 85%; height: 80px;" />
        </div>
      )}

      {!loading && loadError && (
        <div style="padding: 20px;">
          <div class="fab-alert fab-alert-danger">{loadError}</div>
        </div>
      )}

      {!loading && snapshot && snapshot.bots.length === 0 && (
        <div class="fab-empty">
          <div class="fab-empty-inner">
            <div class="fab-empty-hero">
              <h1>{t.noBotsTitle}</h1>
              <p>{t.noBotsSubtitle}</p>
            </div>
            <div class="fab-steps-grid">
              <div class="fab-step-card">
                <h3>{t.step1Title}</h3>
                <p>{t.step1Desc}</p>
              </div>
              <div class="fab-step-card">
                <h3>{t.step2Title}</h3>
                <p>{t.step2Desc}</p>
              </div>
              <div class="fab-step-card">
                <h3>{t.step3Title}</h3>
                <p>{t.step3Desc}</p>
              </div>
            </div>
            <div style="display: flex; flex-direction: column; align-items: center; gap: 10px;">
              <button
                type="button"
                class="fab-btn fab-btn-primary"
                onClick={() => setShowWizard(true)}
              >
                + {t.startSetup}
              </button>
              <div class="fab-hint" style="text-align: center;">
                {t.openMainTabHint}
              </div>
            </div>
          </div>
        </div>
      )}

      {!loading && snapshot && snapshot.bots.length > 0 && selectedBot && (
        <div class="fab-main">
          <aside class="fab-sidebar" aria-label="Bots">
            {snapshot.bots.map((bot) => {
              const isSelected = bot.config.id === selectedBot.config.id
              return (
                <div
                  key={bot.config.id}
                  class={`fab-bot-row ${isSelected ? 'is-selected' : ''}`}
                  role="button"
                  tabIndex={0}
                  onClick={() => setSelectedBotId(bot.config.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault()
                      setSelectedBotId(bot.config.id)
                    }
                  }}
                >
                  <div class="fab-avatar">
                    {bot.config.avatarDataUri ? (
                      <img src={bot.config.avatarDataUri} alt={bot.config.name} />
                    ) : (
                      <BotStrokeIcon size={17} />
                    )}
                  </div>
                  <div class="fab-bot-meta">
                    <div class="fab-bot-name">{bot.config.name}</div>
                    <div class="fab-bot-status-line">
                      <span class={`fab-dot ${bot.runtime.state}`} />
                      <span>{statusLabel(bot.runtime.state, t)}</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    class="fab-switch"
                    role="switch"
                    aria-checked={bot.config.enabled}
                    aria-label={bot.config.name}
                    onClick={(e) => handleToggleBot(bot, e)}
                  >
                    <span class="fab-switch-thumb" />
                  </button>
                </div>
              )
            })}
          </aside>

          <section class="fab-detail">
            <div class="fab-detail-header">
              <div class="fab-detail-title-group">
                <div class="fab-avatar" style="width: 36px; height: 36px;">
                  {selectedBot.config.avatarDataUri ? (
                    <img src={selectedBot.config.avatarDataUri} alt={selectedBot.config.name} />
                  ) : (
                    <BotStrokeIcon size={18} />
                  )}
                </div>
                <div class="fab-detail-title-text">
                  <h2 class="fab-detail-title">{selectedBot.config.name}</h2>
                  <p class="fab-detail-desc">
                    {selectedBot.config.description ||
                      `${selectedBot.config.domain.toUpperCase()} · ${selectedBot.config.appId}`}
                  </p>
                </div>
              </div>
              <ScrollRow align="end" className="fab-header-actions">
                {isDirty && <span class="fab-badge fab-badge-primary">{t.unsavedChanges}</span>}
                <span class="fab-badge">
                  <span class={`fab-dot ${selectedBot.runtime.state}`} />
                  {statusLabel(selectedBot.runtime.state, t)}
                </span>
                <button
                  type="button"
                  class="fab-btn fab-btn-sm"
                  onClick={() => requestWorker('bots.reconnect', { id: selectedBot.config.id })}
                >
                  {t.reconnect}
                </button>
                <button
                  type="button"
                  class="fab-btn fab-btn-primary fab-btn-sm"
                  disabled={saving || !isDirty}
                  onClick={handleSaveBot}
                >
                  {saving ? t.saving : t.save}
                </button>
              </ScrollRow>
            </div>

            {saveError && (
              <div class="fab-alert fab-alert-danger" style="margin: 8px 20px 0;">
                {saveError}
              </div>
            )}

            <nav class="fab-tabs" role="tablist">
              {(
                [
                  ['overview', t.tabOverview],
                  ['rules', t.tabRules],
                  ['agent', t.tabAgent],
                  ['sessions', `${t.tabSessions} (${botSessions.length})`],
                  ['logs', t.tabLogs]
                ] as [DetailTab, string][]
              ).map(([tabId, label]) => (
                <button
                  key={tabId}
                  type="button"
                  role="tab"
                  aria-selected={activeTab === tabId}
                  class={`fab-tab ${activeTab === tabId ? 'is-active' : ''}`}
                  onClick={() => setActiveTab(tabId)}
                >
                  {label}
                </button>
              ))}
            </nav>

            <div class="fab-tab-body">
              {activeTab === 'overview' && (
                <>
                  {selectedBot.runtime.lastError && (
                    <div class="fab-alert fab-alert-danger">
                      <strong>{statusLabel(selectedBot.runtime.state, t)}: </strong>
                      {selectedBot.runtime.lastError}
                    </div>
                  )}

                  <div class="fab-kpi-grid">
                    <div class="fab-kpi">
                      <div class="fab-kpi-label">{t.todayMessages}</div>
                      <div class="fab-kpi-value">{selectedBot.stats.todayMessages}</div>
                    </div>
                    <div class="fab-kpi">
                      <div class="fab-kpi-label">{t.successRate}</div>
                      <div class="fab-kpi-value">
                        {selectedBot.stats.totalTasks === 0
                          ? '—'
                          : `${Math.round((selectedBot.stats.successTasks / selectedBot.stats.totalTasks) * 100)}%`}
                      </div>
                    </div>
                    <div class="fab-kpi">
                      <div class="fab-kpi-label">{t.avgDuration}</div>
                      <div class="fab-kpi-value">
                        {selectedBot.stats.totalTasks === 0
                          ? '—'
                          : `${(selectedBot.stats.avgDurationMs / 1000).toFixed(1)}s`}
                      </div>
                    </div>
                    <div class="fab-kpi">
                      <div class="fab-kpi-label">{t.activeTasks}</div>
                      <div class="fab-kpi-value">{selectedBot.runtime.activeTasks}</div>
                    </div>
                  </div>

                  <div class="fab-card">
                    <div class="fab-card-header">
                      <h3 class="fab-card-title">{t.credentialsSection}</h3>
                    </div>

                    <div class="fab-field-row">
                      <div class="fab-field">
                        <label class="fab-label">{t.botName}</label>
                        <input
                          class="fab-input"
                          value={draftName}
                          onInput={(e) => setDraftName(e.currentTarget.value)}
                        />
                      </div>
                      <div class="fab-field">
                        <label class="fab-label">{t.domain}</label>
                        <select
                          class="fab-select"
                          value={draftDomain}
                          onChange={(e) => setDraftDomain(e.currentTarget.value as FeishuDomain)}
                        >
                          <option value="feishu">{t.domainFeishu}</option>
                          <option value="lark">{t.domainLark}</option>
                        </select>
                      </div>
                    </div>

                    <div class="fab-field">
                      <label class="fab-label">{t.botDesc}</label>
                      <input
                        class="fab-input"
                        value={draftDesc}
                        placeholder={t.botDescPlaceholder}
                        onInput={(e) => setDraftDesc(e.currentTarget.value)}
                      />
                    </div>

                    <div class="fab-field-row">
                      <div class="fab-field">
                        <label class="fab-label-nowrap">{t.appId}</label>
                        <input
                          class="fab-input"
                          value={draftAppId}
                          onInput={(e) => setDraftAppId(e.currentTarget.value)}
                        />
                      </div>
                      <div class="fab-field">
                        <label class="fab-label-nowrap">{t.appSecret}</label>
                        <input
                          class="fab-input"
                          type="password"
                          value={draftAppSecret}
                          placeholder={
                            selectedBot.secrets.hasAppSecret
                              ? `************ (${selectedBot.secrets.appSecretMasked})`
                              : t.appSecretPlaceholderNew
                          }
                          onInput={(e) => setDraftAppSecret(e.currentTarget.value)}
                        />
                      </div>
                    </div>

                    <div class="fab-field-row">
                      <div class="fab-field">
                        <label class="fab-label-nowrap">{t.verificationToken}</label>
                        <input
                          class="fab-input"
                          type="password"
                          value={draftVerificationToken}
                          placeholder={
                            selectedBot.secrets.hasVerificationToken
                              ? `************ (${selectedBot.secrets.verificationTokenMasked})`
                              : t.appSecretPlaceholderKeep
                          }
                          onInput={(e) => setDraftVerificationToken(e.currentTarget.value)}
                        />
                      </div>
                      <div class="fab-field">
                        <label class="fab-label-nowrap">{t.encryptKey}</label>
                        <input
                          class="fab-input"
                          type="password"
                          value={draftEncryptKey}
                          placeholder={
                            selectedBot.secrets.hasEncryptKey
                              ? `************ (${selectedBot.secrets.encryptKeyMasked})`
                              : t.appSecretPlaceholderKeep
                          }
                          onInput={(e) => setDraftEncryptKey(e.currentTarget.value)}
                        />
                      </div>
                    </div>

                    {botTestResult && (
                      <div class={`fab-alert ${botTestResult.ok ? '' : 'fab-alert-danger'}`}>
                        {botTestResult.ok
                          ? `${t.testSuccess}: ${botTestResult.botName ?? ''}`
                          : `${t.testFailed}: ${botTestResult.error ?? ''}`}
                      </div>
                    )}

                    <div class="fab-row-between">
                      <button
                        type="button"
                        class="fab-btn fab-btn-sm"
                        disabled={testingBot}
                        onClick={handleTestSelectedBot}
                      >
                        {testingBot ? t.testing : t.testConnection}
                      </button>
                      <button
                        type="button"
                        class="fab-btn fab-btn-danger fab-btn-sm"
                        onClick={() => setConfirmDeleteId(selectedBot.config.id)}
                      >
                        {t.deleteBot}
                      </button>
                    </div>
                  </div>

                  <div class="fab-card">
                    <div class="fab-card-header">
                      <h3 class="fab-card-title">{t.recentTasks}</h3>
                      {botTasks.length > 0 && (
                        <button
                          type="button"
                          class="fab-btn fab-btn-sm"
                          onClick={async () => {
                            await requestWorker('history.clear', {
                              botId: selectedBot.config.id
                            })
                            setSnapshot((prev) =>
                              prev
                                ? {
                                    ...prev,
                                    recentTasks: prev.recentTasks.filter(
                                      (x) => x.botId !== selectedBot.config.id
                                    )
                                  }
                                : prev
                            )
                          }}
                        >
                          {t.clearTasks}
                        </button>
                      )}
                    </div>
                    {botTasks.length === 0 ? (
                      <div class="fab-hint">{t.noTasksYet}</div>
                    ) : (
                      <div>
                        {botTasks.map((task) => (
                          <div key={task.id} class="fab-task-row">
                            <div class="fab-task-main">
                              <div class="fab-task-title">{task.promptPreview}</div>
                              <div
                                class="fab-task-meta"
                                title={task.errorSummary ? task.errorSummary : undefined}
                              >
                                {new Date(task.createdAt).toLocaleTimeString()} ·{' '}
                                {chatTypeLabel(task.chatType, t)}
                                {task.threadId ? ` (${task.threadId.slice(-6)})` : ''}
                                {task.errorSummary ? ` · ${task.errorSummary}` : ''}
                              </div>
                            </div>
                            <span
                              class={`fab-badge ${task.status === 'error' ? 'fab-badge-danger' : task.status === 'success' ? 'fab-badge-primary' : ''}`}
                            >
                              {task.status} · {(task.durationMs / 1000).toFixed(1)}s
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </>
              )}

              {activeTab === 'rules' && (
                <>
                <div class="fab-card">
                  <div class="fab-card-header">
                    <h3 class="fab-card-title">{t.systemPrompt}</h3>
                  </div>
                  <textarea
                    class="fab-textarea"
                    style="min-height: 260px;"
                    value={draftSystemPrompt}
                    placeholder={t.systemPromptPlaceholder}
                    onInput={(e) => setDraftSystemPrompt(e.currentTarget.value)}
                  />
                  <span class="fab-hint">{t.systemPromptHint}</span>
                </div>

                <div class="fab-card">
                  <div class="fab-card-header">
                    <h3 class="fab-card-title">{t.contextSection}</h3>
                  </div>
                  <div class="fab-field">
                    <label class="fab-label">{t.contextDir}</label>
                    <input
                      class="fab-input"
                      value={draftContextDir}
                      placeholder={t.contextDirPlaceholder}
                      onInput={(e) => setDraftContextDir(e.currentTarget.value)}
                    />
                    <span class="fab-hint">{t.contextDirHint}</span>
                  </div>
                </div>
                </>
              )}

              {activeTab === 'agent' && (
                <>
                  <div class="fab-alert fab-alert-danger">{t.safetyRiskBanner}</div>

                  <div class="fab-card">
                    <div class="fab-card-header">
                      <h3 class="fab-card-title">{t.agentSection}</h3>
                      <button
                        type="button"
                        class="fab-btn fab-btn-sm"
                        disabled={refreshingAgents}
                        onClick={handleRefreshAgents}
                      >
                        {refreshingAgents ? t.testing : t.refreshAgents}
                      </button>
                    </div>

                    <div class="fab-field">
                      <label class="fab-label">{t.environmentLabel}</label>
                      <select
                        class="fab-select"
                        value={draftEnvironment}
                        onChange={(e) => {
                          const nextEnv = e.currentTarget.value || 'local'
                          setDraftEnvironment(nextEnv)
                          const nextList = snapshot.workspaces.filter(
                            (w) => (w.environment || 'local') === nextEnv
                          )
                          const first = nextList.find((w) => w.isActive) ?? nextList[0]
                          setDraftWorkspaceId(first?.id ?? '')
                          setDraftCwd(first?.path ?? '')
                          setDraftAgentId('')
                        }}
                      >
                        {(snapshot.environments?.length
                          ? snapshot.environments
                          : [{ id: 'local', name: 'local', kind: 'local' as const, connected: true }]
                        ).map((env) => (
                          <option key={env.id} value={env.id}>
                            {env.id === 'local'
                              ? t.environmentLocal
                              : `${env.name} (${env.kind === 'ssh' ? t.environmentSsh : t.environmentRemote} · ${env.connected ? t.environmentConnected : t.environmentOffline})`}
                          </option>
                        ))}
                      </select>
                      <span class="fab-hint">{t.environmentHint}</span>
                    </div>

                    <div class="fab-field">
                      <label class="fab-label">{t.workspaceLabel}</label>
                      {envWorkspaces.length === 0 ? (
                        <div class="fab-hint">{t.noWorkspacesDetected}</div>
                      ) : (
                        <select
                          class="fab-select"
                          value={draftWorkspaceId}
                          onChange={(e) => {
                            const id = e.currentTarget.value
                            setDraftWorkspaceId(id)
                            // Binding a workspace means: use the harness it was
                            // created with. The user can still pick an explicit
                            // override afterwards.
                            if (id) setDraftAgentId('')
                            const ws = envWorkspaces.find((w) => w.id === id)
                            setDraftCwd(ws?.path ?? '')
                          }}
                        >
                          <option value="">{t.followActiveWorkspace}</option>
                          {envWorkspaces.map((ws) => (
                            <option key={ws.id} value={ws.id}>
                              {ws.project ? `${ws.project} / ` : ''}
                              {ws.name}
                              {ws.branch ? ` (${ws.branch})` : ''}
                              {ws.isActive ? ` · ${t.workspaceActive}` : ''}
                            </option>
                          ))}
                        </select>
                      )}
                      {draftWorkspaceId && selectedWorkspace ? (
                        <div class="fab-hint" style="margin-top: 6px;">
                          <div>
                            {t.workspacePath}: <code>{selectedWorkspace.path}</code>
                          </div>
                          <div>
                            {t.workspaceDefaultAgent}:{' '}
                            {selectedWorkspace.defaultAgentId
                              ? agentDisplayName(selectedWorkspace.defaultAgentId)
                              : t.workspaceAgentUnknown}
                          </div>
                          <div>{t.workspaceInheritHint}</div>
                        </div>
                      ) : (
                        <div class="fab-hint" style="margin-top: 6px;">
                          <div>{t.followActiveWorkspaceHint}</div>
                          {selectedWorkspace && (
                            <div>
                              {t.workspacePath}: <code>{selectedWorkspace.path}</code>
                              {' · '}
                              {t.workspaceDefaultAgent}:{' '}
                              {selectedWorkspace.defaultAgentId
                                ? agentDisplayName(selectedWorkspace.defaultAgentId)
                                : t.workspaceAgentUnknown}
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    <div class="fab-field">
                      <label class="fab-label">{t.selectedAgent}</label>
                      {snapshot.agents.length === 0 ? (
                        <div class="fab-hint">{t.noAgentsDetected}</div>
                      ) : (
                        <select
                          class="fab-select"
                          value={draftAgentId}
                          onChange={(e) => setDraftAgentId(e.currentTarget.value)}
                        >
                          <option value="">
                            {t.followWorkspaceAgent}
                            {selectedWorkspace?.defaultAgentId
                              ? ` (${agentDisplayName(selectedWorkspace.defaultAgentId)})`
                              : ''}
                          </option>
                          {snapshot.agents.map((ag) => (
                            <option key={ag.id} value={ag.id} disabled={!ag.available}>
                              {ag.displayName} —{' '}
                              {ag.available
                                ? `${t.agentAvailable}${ag.version ? ` (${ag.version})` : ''}`
                                : `${t.agentUnavailable}${ag.reason ? `: ${ag.reason}` : ''}`}
                            </option>
                          ))}
                        </select>
                      )}
                      <span class="fab-hint">{t.followWorkspaceAgentHint}</span>
                    </div>

                    <div class="fab-field">
                      <label class="fab-label">{t.modelLabel}</label>
                      <input
                        class="fab-input"
                        value={draftModel}
                        placeholder={t.modelPlaceholder}
                        onInput={(e) => setDraftModel(e.currentTarget.value)}
                      />
                      <span class="fab-hint">{t.modelHint}</span>
                    </div>

                    {selectedAgentInfo && (
                      <div class="fab-alert">
                        <strong>{t.agentLimitationLabel}: </strong>
                        <span>
                          {selectedAgentInfo.capabilities.supportsReadOnly
                            ? `${t.agentReadOnlySupported} (${selectedAgentInfo.capabilities.readOnlyMechanism ?? ''})`
                            : t.agentReadOnlyUnsupported}
                        </span>
                        {selectedAgentInfo.capabilities.limitationNote && (
                          <div class="fab-hint" style="margin-top: 4px;">
                            {selectedAgentInfo.capabilities.limitationNote}
                          </div>
                        )}
                      </div>
                    )}

                    <div class="fab-field">
                      <label class="fab-label">{t.safetySection}</label>
                      <select
                        class="fab-select"
                        value={draftSafetyMode}
                        onChange={(e) => setDraftSafetyMode(e.currentTarget.value as SafetyMode)}
                      >
                        <option value="confirm">{t.safetyConfirm}</option>
                        <option value="read-only">{t.safetyReadOnly}</option>
                        <option value="full">{t.safetyFull}</option>
                      </select>
                      <span class="fab-hint">
                        {draftSafetyMode === 'confirm'
                          ? t.safetyConfirmDesc
                          : draftSafetyMode === 'read-only'
                            ? t.safetyReadOnlyDesc
                            : t.safetyFullDesc}
                      </span>
                    </div>
                  </div>

                  <div class="fab-card">
                    <div class="fab-card-header">
                      <h3 class="fab-card-title">{t.triggerSection}</h3>
                    </div>

                    <div class="fab-setting-list">
                      <CheckboxRow
                        checked={draftReplyAllP2P}
                        onChange={setDraftReplyAllP2P}
                        label={t.replyAllP2P}
                        hint={t.replyAllP2PHint}
                      />
                      <CheckboxRow
                        checked={draftGroupMention}
                        onChange={setDraftGroupMention}
                        label={t.groupRequireMention}
                        hint={t.groupRequireMentionHint}
                      />
                      <CheckboxRow
                        checked={draftWhitelistOnly}
                        onChange={setDraftWhitelistOnly}
                        label={t.whitelistOnly}
                        hint={t.whitelistOnlyHint}
                      />
                    </div>

                    <div class="fab-field-row">
                      <div class="fab-field">
                        <label class="fab-label">{t.allowUsers}</label>
                        <textarea
                          class="fab-textarea"
                          style="min-height: 64px;"
                          value={draftAllowUsers}
                          onInput={(e) => setDraftAllowUsers(e.currentTarget.value)}
                        />
                      </div>
                      <div class="fab-field">
                        <label class="fab-label">{t.allowChats}</label>
                        <textarea
                          class="fab-textarea"
                          style="min-height: 64px;"
                          value={draftAllowChats}
                          onInput={(e) => setDraftAllowChats(e.currentTarget.value)}
                        />
                      </div>
                    </div>

                    <div class="fab-field-row">
                      <div class="fab-field">
                        <label class="fab-label">{t.denyUsers}</label>
                        <textarea
                          class="fab-textarea"
                          style="min-height: 54px;"
                          value={draftDenyUsers}
                          onInput={(e) => setDraftDenyUsers(e.currentTarget.value)}
                        />
                      </div>
                      <div class="fab-field">
                        <label class="fab-label">{t.denyChats}</label>
                        <textarea
                          class="fab-textarea"
                          style="min-height: 54px;"
                          value={draftDenyChats}
                          onInput={(e) => setDraftDenyChats(e.currentTarget.value)}
                        />
                      </div>
                    </div>

                    <div class="fab-field">
                      <label class="fab-label">{t.adminUsers}</label>
                      <textarea
                        class="fab-textarea"
                        style="min-height: 50px;"
                        value={draftAdminUsers}
                        onInput={(e) => setDraftAdminUsers(e.currentTarget.value)}
                      />
                    </div>
                  </div>

                  <div class="fab-card">
                    <div class="fab-card-header">
                      <h3 class="fab-card-title">{t.replySection}</h3>
                    </div>
                    <div class="fab-field">
                      <label class="fab-label">{t.replyFormat}</label>
                      <select
                        class="fab-select"
                        value={draftReplyFormat}
                        onChange={(e) => setDraftReplyFormat(e.currentTarget.value as ReplyFormat)}
                      >
                        <option value="card">{t.replyFormatCard}</option>
                        <option value="markdown">{t.replyFormatMarkdown}</option>
                        <option value="text">{t.replyFormatText}</option>
                      </select>
                      <span class="fab-hint">{t.replyFormatHint}</span>
                    </div>
                    <div class="fab-setting-list">
                      <CheckboxRow
                        checked={draftReactionEnabled}
                        onChange={setDraftReactionEnabled}
                        label={t.reactionEnabled}
                        hint={t.reactionEnabledHint}
                      />
                    </div>
                    <div class="fab-field-row">
                      {draftReplyFormat === 'card' && (
                        <div class="fab-field">
                          <label class="fab-label">{t.replyStyle}</label>
                          <select
                            class="fab-select"
                            value={draftReplyStyle}
                            onChange={(e) => setDraftReplyStyle(e.currentTarget.value as ReplyStyle)}
                          >
                            <option value="stream">{t.replyStream}</option>
                            <option value="once">{t.replyOnce}</option>
                          </select>
                          <span class="fab-hint">{t.replyStyleHint}</span>
                        </div>
                      )}
                      <div class="fab-field">
                        <label class="fab-label">{t.timeoutSec}</label>
                        <input
                          class="fab-input"
                          type="number"
                          min={MIN_TASK_TIMEOUT_SEC}
                          max={MAX_TASK_TIMEOUT_SEC}
                          value={draftTimeoutSec}
                          onInput={(e) => setDraftTimeoutSec(Number(e.currentTarget.value))}
                        />
                        <span class="fab-hint">{t.timeoutSecHint}</span>
                      </div>
                    </div>
                    <div class="fab-field-row">
                      <div class="fab-field">
                        <label class="fab-label">{t.maxConcurrency}</label>
                        <input
                          class="fab-input"
                          type="number"
                          min={1}
                          max={10}
                          value={draftMaxConcurrency}
                          onInput={(e) => setDraftMaxConcurrency(Number(e.currentTarget.value))}
                        />
                      </div>
                      <div class="fab-field">
                        <label class="fab-label">{t.maxHistoryTurns}</label>
                        <input
                          class="fab-input"
                          type="number"
                          min={1}
                          max={50}
                          value={draftMaxHistoryTurns}
                          onInput={(e) => setDraftMaxHistoryTurns(Number(e.currentTarget.value))}
                        />
                      </div>
                    </div>
                  </div>

                  <details class="fab-details">
                    <summary class="fab-details-summary">
                      <span class="fab-details-chevron" aria-hidden="true" />
                      <span class="fab-card-title">{t.advancedSection}</span>
                    </summary>
                    <div class="fab-details-body">
                      <div class="fab-setting-list">
                        <CheckboxRow
                          checked={draftProactiveAlerts}
                          onChange={setDraftProactiveAlerts}
                          label={t.proactiveAlerts}
                          hint={t.proactiveAlertsHint}
                        />
                        <CheckboxRow
                          checked={draftAutoFetchThreadContext}
                          onChange={setDraftAutoFetchThreadContext}
                          label={t.autoFetchThreadContext}
                          hint={t.autoFetchThreadContextHint}
                        />
                        <CheckboxRow
                          checked={draftAutoArtifactOnLongReply}
                          onChange={setDraftAutoArtifactOnLongReply}
                          label={t.autoArtifactOnLongReply}
                          hint={t.autoArtifactOnLongReplyHint}
                        />
                      </div>
                    </div>
                  </details>
                </>
              )}

              {activeTab === 'sessions' && (
                <div class="fab-card">
                  <div class="fab-card-header" style="gap: 10px;">
                    <h3 class="fab-card-title">{t.tabSessions}</h3>
                    <button
                      type="button"
                      class="fab-btn fab-btn-danger fab-btn-sm"
                      disabled={botSessions.length === 0}
                      onClick={() => setConfirmClearSessions({ botId: selectedBot.config.id })}
                    >
                      {t.clearAllSessions}
                    </button>
                  </div>

                  {botSessions.length > 0 && (
                    <ScrollRow>
                      {(
                        [
                          ['all', `${t.sessionsAll} (${sessionCounts.all})`],
                          ['p2p', `${t.chatTypeP2P} (${sessionCounts.p2p})`],
                          ['group', `${t.chatTypeGroup} (${sessionCounts.group})`],
                          ['topic', `${t.chatTypeTopic} (${sessionCounts.topic})`]
                        ] as const
                      ).map(([kind, label]) => (
                        <button
                          key={kind}
                          type="button"
                          class={`fab-btn fab-btn-sm ${sessionFilter === kind ? 'fab-btn-primary' : ''}`}
                          onClick={() => setSessionFilter(kind)}
                        >
                          {label}
                        </button>
                      ))}
                    </ScrollRow>
                  )}

                  {botSessions.length === 0 ? (
                    <div class="fab-hint">{t.sessionsEmpty}</div>
                  ) : filteredSessions.length === 0 ? (
                    <div class="fab-hint">{t.sessionsEmptyFiltered}</div>
                  ) : (
                    <div class="fab-session-list">
                      {filteredSessions.map((sess) => (
                        <div
                          key={`${sess.botId}:${sess.sessionKey}`}
                          class="fab-session-card"
                        >
                          <div class="fab-row-between">
                            <div class="fab-scroll-row" style="min-width: 0;">
                              <span class={chatTypeBadgeClass(sess.chatType)}>
                                {chatTypeLabel(sess.chatType, t)}
                              </span>
                              <strong class="fab-session-id" title={sess.sessionKey}>
                                {sessionPrimaryTitle(sess)}
                              </strong>
                              <span class="fab-badge">
                                {Math.floor(sess.turns.length / 2)} {t.turnsCount}
                              </span>
                              {sess.paused && (
                                <span class="fab-badge fab-badge-danger">{t.sessionPaused}</span>
                              )}
                              {sess.orcaSessionId && (
                                <span class="fab-badge fab-badge-primary">
                                  Orca: {sess.orcaSessionId.slice(0, 8)}
                                </span>
                              )}
                              {sess.agentIdOverride && (
                                <span class="fab-badge fab-badge-primary">
                                  {t.sessionAgentOverride}: {sess.agentIdOverride}
                                </span>
                              )}
                              {sess.modelOverride && (
                                <span class="fab-badge fab-badge-primary">
                                  Model: {sess.modelOverride}
                                </span>
                              )}
                            </div>
                            <button
                              type="button"
                              class="fab-btn fab-btn-sm"
                              onClick={() =>
                                setConfirmClearSessions({
                                  botId: selectedBot.config.id,
                                  sessionKey: sess.sessionKey
                                })
                              }
                            >
                              {t.clearSession}
                            </button>
                          </div>
                          <SessionTarget
                            botId={sess.botId}
                            sessionKey={sess.sessionKey}
                            t={t}
                            notify={showToast}
                          />
                          <div class="fab-session-meta">
                            {sess.chatType === 'topic' && sess.chatId && (
                              <span>
                                {t.sessionFromGroup}: {sess.chatId} ·{' '}
                              </span>
                            )}
                            <span>
                              {t.lastActive}: {new Date(sess.updatedAt).toLocaleString()}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'logs' && (
                <div class="fab-card">
                  <div class="fab-card-header" style="gap: 10px;">
                    <ScrollRow>
                      {(['all', 'info', 'warn', 'error'] as const).map((lvl) => (
                        <button
                          key={lvl}
                          type="button"
                          class={`fab-btn fab-btn-sm ${logFilter === lvl ? 'fab-btn-primary' : ''}`}
                          onClick={() => setLogFilter(lvl)}
                        >
                          {lvl === 'all' ? t.logsAll : lvl.toUpperCase()}
                        </button>
                      ))}
                    </ScrollRow>
                    <div class="fab-row-end" style="flex-shrink: 0;">
                      <button type="button" class="fab-btn fab-btn-sm" onClick={copyLogs}>
                        {t.logsCopy}
                      </button>
                      <button
                        type="button"
                        class="fab-btn fab-btn-sm"
                        onClick={async () => {
                          await requestWorker('logs.clear', {
                            botId: selectedBot.config.id
                          })
                          setSnapshot((prev) =>
                            prev
                              ? {
                                  ...prev,
                                  logs: prev.logs.filter((l) => l.botId !== selectedBot.config.id)
                                }
                              : prev
                          )
                        }}
                      >
                        {t.logsClear}
                      </button>
                    </div>
                  </div>

                  <div class="fab-log-box" ref={logBoxRef}>
                    {filteredLogs.length === 0 ? (
                      <div class="fab-hint">{t.logsEmpty}</div>
                    ) : (
                      filteredLogs.map((entry) => (
                        <div
                          key={entry.id}
                          class={`fab-log-line ${entry.level === 'error' ? 'fab-log-level-error' : ''}`}
                        >
                          <span class="fab-log-time">
                            {new Date(entry.timestamp).toLocaleTimeString()}
                          </span>
                          <span>
                            [{entry.level.toUpperCase()}][{entry.scope}] {entry.message}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          </section>
        </div>
      )}

      {showWizard && (
        <AddBotWizard
          t={t}
          locale={locale}
          agents={snapshot?.agents ?? []}
          environments={snapshot?.environments ?? []}
          workspaces={snapshot?.workspaces ?? []}
          defaultWorkspaceId={snapshot?.defaultWorkspaceId ?? ''}
          defaultCwd={snapshot?.defaultCwd ?? ''}
          onClose={() => setShowWizard(false)}
          onTest={(input) => requestWorker('bots.testConnection', input)}
          onCreate={handleCreateBot}
        />
      )}

      {confirmDeleteId && (
        <div class="fab-modal-backdrop" role="dialog" aria-modal="true">
          <div class="fab-modal" style="max-width: 380px;">
            <strong>{t.deleteConfirmTitle}</strong>
            <div class="fab-hint">{t.deleteConfirmDesc}</div>
            <div class="fab-row-end">
              <button type="button" class="fab-btn" onClick={() => setConfirmDeleteId(null)}>
                {t.cancel}
              </button>
              <button type="button" class="fab-btn fab-btn-danger" onClick={handleConfirmDelete}>
                {t.confirmDelete}
              </button>
            </div>
          </div>
        </div>
      )}

      {confirmClearSessions && (
        <div class="fab-modal-backdrop" role="dialog" aria-modal="true">
          <div class="fab-modal" style="max-width: 380px;">
            <strong>{t.clearSessionsConfirmTitle}</strong>
            <div class="fab-hint">{t.clearSessionsConfirmDesc}</div>
            <div class="fab-row-end">
              <button
                type="button"
                class="fab-btn"
                onClick={() => setConfirmClearSessions(null)}
              >
                {t.cancel}
              </button>
              <button
                type="button"
                class="fab-btn fab-btn-danger"
                onClick={handleConfirmClearSessions}
              >
                {t.confirmClear}
              </button>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div class="fab-toast" role="status" aria-live="polite">
          {toast}
        </div>
      )}
    </div>
  )
}
