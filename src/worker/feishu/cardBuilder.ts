import type * as Lark from '@larksuiteoapi/node-sdk'

const MAX_CARD_MARKDOWN_LEN = 24_000

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

function truncateCardText(text: string): string {
  if (text.length <= MAX_CARD_MARKDOWN_LEN) return text
  return `${text.slice(0, MAX_CARD_MARKDOWN_LEN - 40)}\n\n… *(truncated)*`
}

export function buildReplyCard(params: {
  title: string
  body: string
  status: 'streaming' | 'done' | 'error'
  footer?: string
}): string {
  const template =
    params.status === 'error' ? 'red' : params.status === 'streaming' ? 'blue' : 'green'
  const elements: Record<string, unknown>[] = [
    {
      tag: 'markdown',
      content: truncateCardText(params.body || '…')
    }
  ]
  if (params.footer) {
    elements.push({
      tag: 'note',
      elements: [{ tag: 'plain_text', content: params.footer }]
    })
  }
  return JSON.stringify({
    config: { wide_screen_mode: true, update_multi: true },
    header: {
      template,
      title: { tag: 'plain_text', content: params.title }
    },
    elements
  })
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
  params: { chatId: string; replyToMessageId?: string; replyInThread?: boolean; cardJson: string }
): Promise<string | undefined> {
  if (params.replyToMessageId) {
    const res = await withFeishuRetry(() =>
      client.im.v1.message.reply({
        path: { message_id: params.replyToMessageId! },
        data: {
          msg_type: 'interactive',
          content: params.cardJson,
          ...(params.replyInThread ? { reply_in_thread: true } : {})
        }
      })
    )
    return res?.data?.message_id
  }
  const res = await withFeishuRetry(() =>
    client.im.v1.message.create({
      params: { receive_id_type: 'chat_id' },
      data: { receive_id: params.chatId, msg_type: 'interactive', content: params.cardJson }
    })
  )
  return res?.data?.message_id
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
