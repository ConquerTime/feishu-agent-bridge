import { useState } from 'preact/hooks'
import type { Dictionary } from '../i18n'
import { requestWorker } from '../rpc'

export function SessionTarget({ botId, sessionKey, t, notify }: {
  botId: string; sessionKey: string; t: Dictionary; notify: (message: string) => void
}) {
  const [options, setOptions] = useState<{ id: string; title: string }[] | null>(null)
  const [busy, setBusy] = useState(false)
  async function select(id: string | null) {
    setBusy(true)
    try {
      await requestWorker('sessions.select', { botId, sessionKey, id })
      setOptions(null)
      notify(t.savedToast)
    } catch (err) { notify(err instanceof Error ? err.message : String(err)) }
    finally { setBusy(false) }
  }
  async function list() {
    setBusy(true)
    try { setOptions(await requestWorker('sessions.options', { botId, sessionKey })) }
    catch (err) { notify(err instanceof Error ? err.message : String(err)) }
    finally { setBusy(false) }
  }
  return <div>
    <button class="fab-btn fab-btn-sm" disabled={busy} onClick={() => void select(null)}>{t.newSession}</button>{' '}
    <button class="fab-btn fab-btn-sm" disabled={busy} onClick={list}>{t.chooseSession}</button>
    {options && (options.length ? <select class="fab-select" aria-label={t.chooseSession} disabled={busy} value=""
      onChange={e => { if (e.currentTarget.value) void select(e.currentTarget.value) }}>
      <option value="">{t.chooseSession}</option>
      {options.map(o => <option key={o.id} value={o.id}>{o.title} · {o.id.slice(0, 8)}</option>)}
    </select> : <div class="fab-hint">{t.noIdleChats}</div>)}
  </div>
}
