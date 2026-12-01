import type { FeishuChatType } from '../../shared/types'

export interface FeishuMention {
  key: string
  openId?: string
  name?: string
}

export interface ParsedFeishuMessage {
  messageId: string
  chatId: string
  chatType: FeishuChatType
  /** Present when message belongs to a Feishu group topic / message thread (omt_...). */
  threadId?: string
  senderOpenId: string
  messageType: string
  rawText: string
  cleanText: string
  mentions: FeishuMention[]
  mentionedBot: boolean
  createTime: number
}

interface RawEventMention {
  key?: string
  id?: { open_id?: string; user_id?: string; union_id?: string }
  name?: string
}

export interface RawFeishuMessageEvent {
  sender?: {
    sender_id?: { open_id?: string; user_id?: string; union_id?: string }
    sender_type?: string
  }
  message?: {
    message_id?: string
    root_id?: string
    parent_id?: string
    thread_id?: string
    chat_id?: string
    chat_type?: string
    message_type?: string
    content?: string
    create_time?: string
    mentions?: RawEventMention[]
  }
}

interface PostElement {
  tag?: string
  text?: string
  href?: string
  user_name?: string
  code?: string
}

function extractPostParagraphs(paragraphs: unknown): string {
  if (!Array.isArray(paragraphs)) return ''
  const lines: string[] = []
  for (const para of paragraphs) {
    if (!Array.isArray(para)) continue
    const parts: string[] = []
    for (const rawEl of para) {
      if (!rawEl || typeof rawEl !== 'object') continue
      const el = rawEl as PostElement
      if (el.tag === 'text' && typeof el.text === 'string') {
        parts.push(el.text)
      } else if (el.tag === 'a' && typeof el.text === 'string') {
        parts.push(el.href ? `${el.text} (${el.href})` : el.text)
      } else if (el.tag === 'at' && typeof el.user_name === 'string') {
        parts.push(`@${el.user_name}`)
      } else if (el.tag === 'code_block' && typeof el.text === 'string') {
        parts.push(`\n\`\`\`\n${el.text}\n\`\`\`\n`)
      } else if (typeof el.text === 'string') {
        parts.push(el.text)
      }
    }
    const line = parts.join('').trim()
    if (line.length > 0) lines.push(line)
  }
  return lines.join('\n')
}

export function extractTextFromContent(messageType: string, contentJson: string): string {
  if (!contentJson) return ''
  let parsed: Record<string, unknown>
  try {
    parsed = JSON.parse(contentJson) as Record<string, unknown>
  } catch {
    return contentJson.trim()
  }

  if (messageType === 'text') {
    return typeof parsed.text === 'string' ? parsed.text : ''
  }

  if (messageType === 'post') {
    // Feishu post can be either { title, content: [[...]] } or { zh_cn: { title, content }, en_us: ... }
    const candidate =
      Array.isArray(parsed.content)
        ? parsed
        : (parsed.zh_cn as Record<string, unknown> | undefined) ??
          (parsed.en_us as Record<string, unknown> | undefined) ??
          (Object.values(parsed).find(
            (v) => v && typeof v === 'object' && Array.isArray((v as Record<string, unknown>).content)
          ) as Record<string, unknown> | undefined)

    if (!candidate) return ''
    const title = typeof candidate.title === 'string' ? candidate.title.trim() : ''
    const body = extractPostParagraphs(candidate.content)
    return title ? `${title}\n${body}`.trim() : body
  }

  return ''
}

export function stripMentionPlaceholders(text: string, mentions: FeishuMention[]): string {
  let out = text
  for (const m of mentions) {
    if (m.key) {
      out = out.split(m.key).join('')
    }
  }
  // Remove leftover @_user_N tokens if any
  out = out.replace(/@_user_\d+/g, '')
  return out.replace(/\s+/g, ' ').trim()
}

export function parseFeishuMessageEvent(
  event: RawFeishuMessageEvent,
  botOpenId?: string,
  _botName?: string
): ParsedFeishuMessage | null {
  const msg = event?.message
  if (!msg?.message_id || !msg.chat_id) return null

  // Ignore messages sent by bots/apps to prevent loops
  const allowedChatTypes = new Set(['p2p', 'group', 'topic', 'topic_group'])
  if (
    event.sender?.sender_type !== 'user' ||
    !event.sender.sender_id?.open_id ||
    !msg.chat_type ||
    !allowedChatTypes.has(msg.chat_type)
  ) {
    return null
  }

  const messageType = msg.message_type || 'text'
  const rawText = extractTextFromContent(messageType, msg.content || '')
  const mentions: FeishuMention[] = (msg.mentions ?? [])
    .filter((m) => Boolean(m))
    .map((m) => ({
      key: m.key ?? '',
      openId: m.id?.open_id,
      name: m.name
    }))

  // Display names and mention placeholder positions are not stable identities.
  const mentionedBot = Boolean(botOpenId) && mentions.some(m => m.openId === botOpenId)

  const cleanText = stripMentionPlaceholders(rawText, mentions)
  const rawThreadId =
    msg.thread_id?.trim() ||
    (msg.chat_type === 'topic' || msg.chat_type === 'topic_group'
      ? msg.root_id?.trim() || msg.message_id
      : '')
  const threadId = msg.chat_type === 'p2p' || !rawThreadId ? undefined : rawThreadId
  const chatType: FeishuChatType =
    msg.chat_type === 'p2p' ? 'p2p' : threadId ? 'topic' : 'group'
  const senderOpenId = event.sender?.sender_id?.open_id ?? ''
  const createTime = msg.create_time ? Number(msg.create_time) || Date.now() : Date.now()

  return {
    messageId: msg.message_id,
    chatId: msg.chat_id,
    chatType,
    ...(threadId ? { threadId } : {}),
    senderOpenId,
    messageType,
    rawText,
    cleanText,
    mentions,
    mentionedBot,
    createTime
  }
}
