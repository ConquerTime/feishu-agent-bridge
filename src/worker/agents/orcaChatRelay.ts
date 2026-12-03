import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { setTimeout as delay } from 'node:timers/promises'

type Run = (args: string[], signal: AbortSignal) => Promise<{
  ok?: boolean
  result?: { terminal?: { handle?: string } }
  error?: { message?: string }
}>

const quote = (arg: string) => `'${arg.replaceAll("'", "'\\''")}'`

/** An orchestration sender must execute inside its own pane. Never use the recipient as --from. */
export async function deliverChatMail(binary: string, worktree: string, targetAddress: string,
  subject: string, body: string, signal: AbortSignal, run: Run, environment = 'local'): Promise<void> {
  if (process.platform === 'win32') throw new Error('Orca Chat relay currently requires a POSIX shell.')
  const envName = environment.trim() || 'local'
  const recipient = targetAddress.includes(':') || targetAddress.startsWith('term_')
    ? targetAddress
    : `orca_session_id:${targetAddress}`
  if (envName !== 'local') {
    // Remote environment: create an ephemeral relay terminal on the remote host to obtain
    // a valid calling `--from` handle, then invoke `orca orchestration send` from the local CLI
    // targeting `--environment <envName>` (no `orca` binary required on the remote server).
    let handle: string | undefined
    try {
      const created = await run(['terminal', 'create', '--environment', envName, '--worktree', worktree,
        '--title', 'Feishu Bridge · relay'], signal)
      handle = created.result?.terminal?.handle
      if (!created.ok || !handle) throw new Error(created.error?.message || 'Orca did not return the remote relay terminal handle.')
      const sent = await run(['orchestration', 'send', '--environment', envName, '--from', handle,
        '--to', recipient, '--type', 'handoff', '--subject', subject, '--body', body], signal)
      if (!sent.ok) throw new Error(sent.error?.message || 'Orca rejected the remote follow-up.')
      return
    } finally {
      if (handle) await run(['terminal', 'close', '--environment', envName, '--terminal', handle], AbortSignal.timeout(3000)).catch(() => undefined)
    }
  }
  const dir = await mkdtemp(path.join(os.tmpdir(), 'fab-relay-'))
  const file = (name: string) => path.join(dir, name)
  let handle: string | undefined
  try {
    const args = [binary, 'orchestration', 'send', '--environment', 'local', '--to',
      recipient, '--type', 'handoff', '--subject', subject, '--body-file', file('body'), '--json']
    // Publish a complete receipt atomically. Message text is data, never shell input.
    const script = `${args.map(quote).join(' ')} > ${quote(file('pending'))}\nmv ${quote(file('pending'))} ${quote(file('receipt'))}\n`
    await Promise.all([writeFile(file('body'), body, { mode: 0o600 }), writeFile(file('send.sh'), script, { mode: 0o600 })])
    const created = await run(['terminal', 'create', '--environment', 'local', '--worktree', worktree,
      '--title', 'Feishu Bridge · relay', '--command', `sh ${quote(file('send.sh'))}`], signal)
    handle = created.result?.terminal?.handle
    if (!created.ok || !handle) throw new Error(created.error?.message || 'Orca did not return the relay terminal handle.')
    const deadline = Date.now() + 15000
    while (!signal.aborted && Date.now() < deadline) {
      let raw: string
      try { raw = await readFile(file('receipt'), 'utf8') } catch (err) {
        if ((err as NodeJS.ErrnoException).code !== 'ENOENT') throw err
        await delay(150, undefined, { signal })
        continue
      }
      const receipt = JSON.parse(raw) as { ok?: boolean; error?: { message?: string } }
      if (!receipt.ok) throw new Error(receipt.error?.message || 'Orca rejected the follow-up.')
      return
    }
    throw new Error('No Orca delivery receipt. Check the target chat before retrying.')
  } finally {
    if (handle) await run(['terminal', 'close', '--environment', 'local', '--terminal', handle], AbortSignal.timeout(3000)).catch(() => undefined)
    await rm(dir, { recursive: true, force: true })
  }
}
