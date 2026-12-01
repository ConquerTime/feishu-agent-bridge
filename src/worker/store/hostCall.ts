import type { OrcaWorkerApi } from 'orca/worker'
import type { HostCapabilitiesReport, WorkspaceOption } from '../../shared/types'

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

interface MaybeHostError {
  code?: string
  message?: string
  retryable?: boolean
  retryAfterMs?: number
}

/**
 * Calls a host method with automatic retry on `rate_limited` honoring `retryAfterMs`.
 */
export async function callHostWithRetry<T>(
  fn: () => Promise<T>,
  maxAttempts = 4
): Promise<T> {
  let attempt = 0
  while (true) {
    try {
      return await fn()
    } catch (err) {
      attempt += 1
      const e = err as MaybeHostError | null
      if (e?.code === 'rate_limited' && attempt < maxAttempts) {
        const delay = typeof e.retryAfterMs === 'number' && e.retryAfterMs > 0
          ? Math.min(e.retryAfterMs, 15_000)
          : 500 * attempt
        await sleep(delay)
        continue
      }
      throw err
    }
  }
}

export async function probeHostCapabilities(
  orca: OrcaWorkerApi
): Promise<HostCapabilitiesReport> {
  const hasStorage = orca.host.has('storage.get') && orca.host.has('storage.set')
  const hasSecrets = orca.host.has('secrets.get') && orca.host.has('secrets.set')
  const hasNotifications = orca.host.has('notifications.show')
  const hasWorkspaceRead = orca.host.has('workspace.readContext')
  const hasStatusBar = orca.host.has('statusBar.update')

  let secretsProtection: HostCapabilitiesReport['secretsProtection'] = 'unknown'
  if (orca.host.has('secrets.protection')) {
    try {
      const res = await callHostWithRetry(() => orca.host.call('secrets.protection', {}))
      secretsProtection = res.status
    } catch {
      secretsProtection = 'unknown'
    }
  }

  return {
    apiMajor: orca.api.major,
    apiMinor: orca.api.minor,
    hasStorage,
    hasSecrets,
    hasNotifications,
    hasWorkspaceRead,
    hasStatusBar,
    secretsProtection
  }
}

export async function readWorkspaceDefaults(
  orca: OrcaWorkerApi
): Promise<{ defaultCwd: string; workspaces: WorkspaceOption[] }> {
  const workspaces: WorkspaceOption[] = []
  let defaultCwd = ''

  if (orca.host.has('workspace.list')) {
    try {
      const list = await callHostWithRetry(() => orca.host.call('workspace.list', {}))
      for (const ws of list.workspaces) {
        if (!ws.hostId || ws.hostId === 'local') {
          workspaces.push({
            id: ws.id,
            name: ws.name,
            path: ws.path,
            branch: ws.branch
          })
        }
      }
    } catch {
      // Optional degradation
    }
  }

  if (orca.host.has('workspace.readContext')) {
    try {
      const ctx = await callHostWithRetry(() => orca.host.call('workspace.readContext', {}))
      if (ctx?.workspaceId) {
        const match = workspaces.find((w) => w.id === ctx.workspaceId)
        if (match?.path) {
          defaultCwd = match.path
        }
      }
    } catch {
      // Optional degradation
    }
  }

  if (!defaultCwd && workspaces.length > 0) {
    defaultCwd = workspaces[0]?.path ?? ''
  }

  return { defaultCwd, workspaces }
}

export async function notifyUser(
  orca: OrcaWorkerApi,
  title: string,
  body?: string
): Promise<void> {
  if (!orca.host.has('notifications.show')) return
  try {
    await callHostWithRetry(() =>
      orca.host.call('notifications.show', body ? { title, body } : { title })
    )
  } catch {
    // Notifications are best-effort
  }
}

export async function updateStatusBar(
  orca: OrcaWorkerApi,
  params: {
    text: string
    tone: 'neutral' | 'accent' | 'success' | 'warning' | 'danger'
    tooltip: string
  }
): Promise<void> {
  if (!orca.host.has('statusBar.update')) return
  try {
    await callHostWithRetry(() =>
      orca.host.call('statusBar.update', {
        id: 'feishu-status',
        icon: 'bot',
        text: params.text,
        tone: params.tone,
        tooltip: params.tooltip
      })
    )
  } catch {
    // Status bar update is best-effort
  }
}
