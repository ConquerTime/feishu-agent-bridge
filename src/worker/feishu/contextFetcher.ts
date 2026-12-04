import type * as Lark from '@larksuiteoapi/node-sdk'

export interface FetchRecentChatContextParams {
  client: Lark.Client
  chatId: string
  threadId?: string
  currentMessageId?: string
  limit?: number
}

const MAX_LINE_CHARS = 240
const MAX_TOTAL_CHARS = 2500

function extractReadableText(msgType: string | undefined, rawContent: string | undefined): string {
  if (!rawContent) return ''
  try {
    const parsed = JSON.parse(rawContent) as Record<string, unknown>
    if (msgType === 'text' && typeof parsed.text === 'string') {
      return parsed.text.replace(/\s+/g, ' ').trim()
    }
    if (msgType === 'post') {
      const root = (parsed.zh_cn ?? parsed.en_us ?? parsed) as {
        title?: string
        content?: Array<Array<{ tag?: string; text?: string }>>
      }
      const parts: string[] = []
      if (typeof root.title === 'string' && root.title.trim()) {
        parts.push(root.title.trim())
      }
      if (Array.isArray(root.content)) {
        for (const para of root.content) {
          if (!Array.isArray(para)) continue
          const line = para
            .map((node) => (typeof node?.text === 'string' ? node.text : ''))
            .join('')
            .trim()
          if (line) parts.push(line)
        }
      }
      return parts.join(' ').replace(/\s+/g, ' ').trim()
    }
    if (msgType === 'interactive') {
      const title =
        typeof parsed.title === 'string'
          ? parsed.title
          : typeof (parsed.header as { title?: { content?: string } } | undefined)?.title?.content ===
              'string'
            ? (parsed.header as { title: { content: string } }).title.content
            : ''
      return title ? `[Card: ${title}]` : '[Interactive Card]'
    }
    if (msgType === 'image') return '[Image]'
    if (msgType === 'file') return `[File: ${String(parsed.file_name ?? 'attachment')}]`
    if (msgType === 'audio') return '[Voice Message]'
    if (msgType === 'merge_forward') return '[Merged Forwarded Messages]'
    return msgType ? `[${msgType}]` : ''
  } catch {
    return rawContent.replace(/\s+/g, ' ').trim()
  }
}

/**
 * Fetches recent messages from a Feishu group chat or topic thread for context.
 * Fails gracefully returning `''` if the bot lacks `im:message.group_msg` or API fails.
 */
export async function fetchRecentChatContext(
  params: FetchRecentChatContextParams
): Promise<string> {
  const limit = Math.max(1, Math.min(20, params.limit ?? 10))
  const containerIdType = params.threadId ? 'thread' : 'chat'
  const containerId = params.threadId || params.chatId
  if (!containerId) return ''

  try {
    const res = await params.client.im.v1.message.list({
      params: {
        container_id_type: containerIdType,
        container_id: containerId,
        sort_type: 'ByCreateTimeDesc',
        page_size: Math.min(50, limit + 2)
      }
    })

    const items = res?.data?.items ?? []
    if (!Array.isArray(items) || items.length === 0) return ''

    const filtered = items
      .filter((item) => {
        if (!item) return false
        if (item.deleted) return false
        if (params.currentMessageId && item.message_id === params.currentMessageId) return false
        return true
      })
      .slice(0, limit)
      .reverse()

    const lines: string[] = []
    let totalChars = 0
    for (const item of filtered) {
      const text = extractReadableText(item.msg_type, item.body?.content)
      if (!text) continue
      const senderRole = item.sender?.sender_type === 'app' ? 'Bot' : 'User'
      const senderId = item.sender?.id ? `(${item.sender.id.slice(-6)})` : ''
      const clipped =
        text.length > MAX_LINE_CHARS ? `${text.slice(0, MAX_LINE_CHARS)}…` : text
      const line = `- ${senderRole}${senderId}: ${clipped}`
      if (totalChars + line.length > MAX_TOTAL_CHARS) break
      lines.push(line)
      totalChars += line.length
    }

    if (lines.length === 0) return ''
    return `[Recent Chat Context]\n${lines.join('\n')}\n[/Recent Chat Context]`
  } catch {
    return ''
  }
}
