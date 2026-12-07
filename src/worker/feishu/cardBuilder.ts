import type * as Lark from '@larksuiteoapi/node-sdk'

const MAX_CARD_MARKDOWN_LEN = 24_000

/**
 * Card JSON 2.0 is the default. Set FEISHU_CARD_V1=1 to force 1.0 cards with
 * `normalizeMarkdownForV1` (fallback for older Feishu clients).
 *
 * The latch below is set once Feishu rejects a 2.0 payload; from then on every
 * card is built as 1.0 so streaming patches stay valid.
 */
let cardV2Disabled = false

function cardV1EnvForced(): boolean {
  const flag = process.env.FEISHU_CARD_V1
  return flag === '1' || flag === 'true'
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

function truncateCardText(text: string): string {
  if (text.length <= MAX_CARD_MARKDOWN_LEN) return text
  return `${text.slice(0, MAX_CARD_MARKDOWN_LEN - 40)}\n\n… *(truncated)*`
}

function isTableRow(line: string): boolean {
  return /^\s*\|.*\|\s*$/.test(line)
}

function isTableDelimiter(line: string): boolean {
  return /^\s*\|?\s*:?-+:?\s*(\|\s*:?-+:?\s*)+\|?\s*$/.test(line)
}

/**
 * Rewrites Card JSON 1.0's limited markdown into equivalent 1.0-safe text:
 * headings become bold lines, tables become fenced code blocks, and block
 * quotes use a "▎" marker. Content inside fenced code blocks is untouched.
 */
export function normalizeMarkdownForV1(md: string): string {
  const lines = md.split('\n')
  const out: string[] = []
  let inFence = false
  let fenceMarker = ''
  let i = 0

  while (i < lines.length) {
    const line = lines[i]!
    const fenceMatch = line.match(/^\s*(`{3,}|~{3,})/)
    if (fenceMatch) {
      const marker = fenceMatch[1]![0]!
      if (!inFence) {
        inFence = true
        fenceMarker = marker
      } else if (marker === fenceMarker) {
        inFence = false
        fenceMarker = ''
      }
      out.push(line)
      i += 1
      continue
    }
    if (inFence) {
      out.push(line)
      i += 1
      continue
    }

    if (isTableRow(line) && i + 1 < lines.length && isTableDelimiter(lines[i + 1]!)) {
      const table = [line, lines[i + 1]!]
      i += 2
      while (i < lines.length && isTableRow(lines[i]!)) {
        table.push(lines[i]!)
        i += 1
      }
      out.push('```', ...table, '```')
      continue
    }

    const heading = line.match(/^#{1,6}\s+(.*)$/)
    if (heading) {
      out.push(`**▍${heading[1]!.trim()}**`)
      i += 1
      continue
    }

    const quote = line.match(/^(\s*)(>+)\s?(.*)$/)
    if (quote) {
      out.push(`${quote[1]!}${'▎'.repeat(quote[2]!.length)}${quote[3]!}`)
      i += 1
      continue
    }

    out.push(line)
    i += 1
  }

  return out.join('\n')
}

function v1Footer(footer: string): Record<string, unknown> {
  return { tag: 'note', elements: [{ tag: 'plain_text', content: footer }] }
}

function v2Footer(footer: string): Record<string, unknown> {
  // Card JSON 2.0 removed/restricted the `note` element; grey markdown is the
  // supported equivalent for small subdued text.
  return { tag: 'markdown', content: `<font color='grey'>${footer}</font>` }
}

function buildV1ReplyCard(params: {
  template: string
  title: string
  body: string
  footer?: string
}): Record<string, unknown> {
  const elements: Record<string, unknown>[] = [
    { tag: 'markdown', content: normalizeMarkdownForV1(params.body) }
  ]
  if (params.footer) elements.push(v1Footer(params.footer))
  return {
    config: { wide_screen_mode: true, update_multi: true },
    header: { template: params.template, title: { tag: 'plain_text', content: params.title } },
    elements
  }
}

export function buildReplyCard(params: {
  title: string
  body: string
  status: 'streaming' | 'done' | 'error'
  footer?: string
}): string {
  const template =
    params.status === 'error' ? 'red' : params.status === 'streaming' ? 'blue' : 'green'
  const body = truncateCardText(params.body || '…')

  if (isCardV2Disabled()) {
    return JSON.stringify(
      buildV1ReplyCard({ template, title: params.title, body, footer: params.footer })
    )
  }

  const elements: Record<string, unknown>[] = [{ tag: 'markdown', content: body }]
  if (params.footer) elements.push(v2Footer(params.footer))
  return JSON.stringify({
    schema: '2.0',
    config: { width_mode: 'fill', update_multi: true },
    header: { template, title: { tag: 'plain_text', content: params.title } },
    body: { elements }
  })
}

export function isCardV2Disabled(): boolean {
  return cardV2Disabled || cardV1EnvForced()
}

/**
 * Converts a Card JSON 2.0 payload into a 1.0 payload so it can be retried
 * after Feishu rejects the 2.0 schema. Returns the input unchanged when it is
 * not a 2.0 card.
 */
export function downgradeCardJsonToV1(cardJson: string): string {
  let card: Record<string, unknown>
  try {
    card = JSON.parse(cardJson) as Record<string, unknown>
  } catch {
    return cardJson
  }
  if (!card || card.schema !== '2.0') return cardJson

  const body = card.body as { elements?: unknown[] } | undefined
  const elements = Array.isArray(body?.elements) ? body.elements : []
  const v1Elements = elements.map((element) => {
    const el = element as Record<string, unknown>
    if (el.tag === 'markdown' && typeof el.content === 'string') {
      return { ...el, content: normalizeMarkdownForV1(el.content) }
    }
    return el
  })

  const v1: Record<string, unknown> = {
    config: { wide_screen_mode: true, update_multi: true },
    elements: v1Elements
  }
  if (card.header) v1.header = card.header
  return JSON.stringify(v1)
}

export function buildConfirmCard(params: {
  botName: string
  agentName: string
  cwd: string
  promptPreview: string
  token: string
  botId: string
  resolved?: 'approved' | 'rejected' | 'expired'
}): string {
  const headerTemplate =
    params.resolved === 'approved'
      ? 'green'
      : params.resolved === 'rejected' || params.resolved === 'expired'
        ? 'grey'
        : 'orange'

  const headerTitle =
    params.resolved === 'approved'
      ? `${params.botName} · Approved`
      : params.resolved === 'rejected'
        ? `${params.botName} · Cancelled`
        : params.resolved === 'expired'
          ? `${params.botName} · Expired`
          : `${params.botName} · Execution Confirmation`

  const elements: Record<string, unknown>[] = [
    {
      tag: 'markdown',
      content:
        `**Agent**: \`${params.agentName}\`\n` +
        `**Workspace**: \`${params.cwd || '(default)'}\`\n` +
        `**Task**:\n> ${params.promptPreview.replace(/\n/g, '\n> ')}`
    }
  ]

  if (!params.resolved) {
    elements.push({
      tag: 'action',
      actions: [
        {
          tag: 'button',
          text: { tag: 'plain_text', content: 'Approve & Run' },
          type: 'primary',
          value: { action: 'approve', token: params.token, botId: params.botId }
        },
        {
          tag: 'button',
          text: { tag: 'plain_text', content: 'Cancel' },
          type: 'danger',
          value: { action: 'reject', token: params.token, botId: params.botId }
        }
      ]
    })
  } else {
    elements.push({
      tag: 'note',
      elements: [{ tag: 'plain_text', content: `Status: ${params.resolved}` }]
    })
  }

  return JSON.stringify({
    config: { wide_screen_mode: true, update_multi: true },
    header: {
      template: headerTemplate,
      title: { tag: 'plain_text', content: headerTitle }
    },
    elements
  })
}

/**
 * Retries Feishu API calls on rate limit (99991400 / HTTP 429) with exponential backoff.
 */
async function withFeishuRetry<T>(fn: () => Promise<T>, maxAttempts = 4): Promise<T> {
  let attempt = 0
  while (true) {
    try {
      return await fn()
    } catch (err) {
      attempt += 1
      const msg = err instanceof Error ? err.message : String(err)
      const isRateLimit = msg.includes('99991400') || msg.includes('429') || msg.includes('frequency')
      if (isRateLimit && attempt < maxAttempts) {
        await sleep(500 * Math.pow(2, attempt - 1))
        continue
      }
      throw err
    }
  }
}

export async function sendTextReply(
  client: Lark.Client,
  params: { chatId: string; replyToMessageId?: string; replyInThread?: boolean; text: string }
): Promise<string | undefined> {
  const content = JSON.stringify({ text: params.text })
  if (params.replyToMessageId) {
    const res = await withFeishuRetry(() =>
      client.im.v1.message.reply({
        path: { message_id: params.replyToMessageId! },
        data: {
          msg_type: 'text',
          content,
          ...(params.replyInThread ? { reply_in_thread: true } : {})
        }
      })
    )
    return res?.data?.message_id
  }
  const res = await withFeishuRetry(() =>
    client.im.v1.message.create({
      params: { receive_id_type: 'chat_id' },
      data: { receive_id: params.chatId, msg_type: 'text', content }
    })
  )
  return res?.data?.message_id
}

export async function sendCardReply(
  client: Lark.Client,
  params: {
    chatId: string
    replyToMessageId?: string
    replyInThread?: boolean
    cardJson: string
    onWarn?: (message: string) => void
  }
): Promise<string | undefined> {
  const send = async (content: string): Promise<string | undefined> => {
    if (params.replyToMessageId) {
      const res = await withFeishuRetry(() =>
        client.im.v1.message.reply({
          path: { message_id: params.replyToMessageId! },
          data: {
            msg_type: 'interactive',
            content,
            ...(params.replyInThread ? { reply_in_thread: true } : {})
          }
        })
      )
      return res?.data?.message_id
    }
    const res = await withFeishuRetry(() =>
      client.im.v1.message.create({
        params: { receive_id_type: 'chat_id' },
        data: { receive_id: params.chatId, msg_type: 'interactive', content }
      })
    )
    return res?.data?.message_id
  }

  try {
    return await send(params.cardJson)
  } catch (err) {
    const fallback = downgradeCardJsonToV1(params.cardJson)
    if (fallback === params.cardJson) throw err
    const reason = err instanceof Error ? err.message : String(err)
    const warning = `Card JSON 2.0 send failed (${reason}); retrying as 1.0.`
    if (params.onWarn) params.onWarn(warning)
    else console.warn(`[feishu-card] ${warning}`)
    try {
      const messageId = await send(fallback)
      cardV2Disabled = true
      return messageId
    } catch {
      throw err
    }
  }
}

export async function patchCardMessage(
  client: Lark.Client,
  messageId: string,
  cardJson: string
): Promise<void> {
  await withFeishuRetry(() =>
    client.im.v1.message.patch({
      path: { message_id: messageId },
      data: { content: cardJson }
    })
  )
}