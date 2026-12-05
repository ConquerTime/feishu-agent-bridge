import { createReadStream } from 'node:fs'
import { stat } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import type * as Lark from '@larksuiteoapi/node-sdk'
import type { LogStore } from '../store/logStore'

const IMAGE_EXTENSIONS = new Set(['.png', '.jpg', '.jpeg', '.webp', '.gif', '.bmp'])
const MAX_IMAGE_BYTES = 10 * 1024 * 1024
const MAX_FILE_BYTES = 30 * 1024 * 1024
const MAX_UPLOADS_PER_REPLY = 5

export interface UploadedReplyImage {
  imageKey: string
  alt: string
  localPath: string
}

export interface OutboundMediaResult {
  cleanedText: string
  uploadedImages: UploadedReplyImage[]
}

function normalizeCandidatePath(raw: string, cwd?: string): string | null {
  let target = raw.trim()
  if (!target) return null
  if (target.startsWith('http://') || target.startsWith('https://') || target.startsWith('data:')) {
    return null
  }
  if (target.startsWith('file://')) {
    try {
      target = fileURLToPath(target)
    } catch {
      target = target.slice('file://'.length)
    }
  }
  if (!path.isAbsolute(target)) {
    if (!cwd) return null
    target = path.resolve(cwd, target)
  }
  const ext = path.extname(target).toLowerCase()
  if (!IMAGE_EXTENSIONS.has(ext)) return null
  return target
}

export async function extractAndUploadAgentMedia(params: {
  client: Lark.Client
  chatId: string
  replyToMessageId?: string
  replyInThread?: boolean
  replyText: string
  cwd?: string
  logs: LogStore
  botId: string
}): Promise<OutboundMediaResult> {
  const { client, replyText, cwd, logs, botId } = params
  if (!replyText) {
    return { cleanedText: replyText, uploadedImages: [] }
  }

  const candidates: Array<{ fullPath: string; alt: string; rawMarkdownMatch?: string }> = []
  const seenPaths = new Set<string>()

  // 1. Markdown image syntax: ![alt](path)
  const mdImgRegex = /!\[([^\]]*)\]\(([^)\n]+)\)/g
  let match: RegExpExecArray | null
  while ((match = mdImgRegex.exec(replyText)) !== null) {
    const alt = (match[1] || '').trim()
    const rawTarget = (match[2] || '').trim().replace(/^['"]|['"]$/g, '')
    const resolved = normalizeCandidatePath(rawTarget, cwd)
    if (resolved && !seenPaths.has(resolved)) {
      seenPaths.add(resolved)
      candidates.push({
        fullPath: resolved,
        alt: alt || path.basename(resolved),
        rawMarkdownMatch: match[0]
      })
    }
  }

  // 2. Explicit or backticked absolute image paths in reply text (e.g. `/tmp/shot.png`, `C:\\Users\\...\\ui.webp`)
  const absImgRegex =
    /(?:`|file:\/\/)?(\/(?:Users|var|tmp|private|opt|home)\/[^\s`'")<>]+\.(?:png|jpg|jpeg|webp|gif|bmp)|[A-Za-z]:[\\/][^\s`'")<>]+\.(?:png|jpg|jpeg|webp|gif|bmp))/gi
  while ((match = absImgRegex.exec(replyText)) !== null) {
    const rawTarget = match[1] || ''
    const resolved = normalizeCandidatePath(rawTarget, cwd)
    if (resolved && !seenPaths.has(resolved)) {
      seenPaths.add(resolved)
      candidates.push({
        fullPath: resolved,
        alt: path.basename(resolved)
      })
    }
  }

  if (candidates.length === 0) {
    return { cleanedText: replyText, uploadedImages: [] }
  }

  let cleanedText = replyText
  const uploadedImages: UploadedReplyImage[] = []

  for (const item of candidates.slice(0, MAX_UPLOADS_PER_REPLY)) {
    const st = await stat(item.fullPath).catch(() => null)
    if (!st || !st.isFile() || st.size <= 0) continue

    if (st.size <= MAX_IMAGE_BYTES) {
      try {
        const res = await client.im.v1.image.create({
          data: {
            image_type: 'message',
            image: createReadStream(item.fullPath)
          }
        })
        const imageKey =
          (res as { image_key?: string; data?: { image_key?: string } } | null)?.image_key ??
          (res as { data?: { image_key?: string } } | null)?.data?.image_key
        if (imageKey) {
          uploadedImages.push({
            imageKey,
            alt: item.alt,
            localPath: item.fullPath
          })
          if (item.rawMarkdownMatch) {
            cleanedText = cleanedText.replace(item.rawMarkdownMatch, '').trim()
          }
        }
      } catch (err) {
        logs.warn(
          'feishu',
          `Failed to upload agent image ${path.basename(item.fullPath)}: ${String(err)}`,
          botId
        )
      }
    } else if (st.size <= MAX_FILE_BYTES) {
      // High-res image > 10MB: upload as file attachment per Feishu API limit
      try {
        const fileRes = await client.im.v1.file.create({
          data: {
            file_type: 'stream',
            file_name: path.basename(item.fullPath),
            file: createReadStream(item.fullPath)
          }
        })
        const fileKey =
          (fileRes as { file_key?: string; data?: { file_key?: string } } | null)?.file_key ??
          (fileRes as { data?: { file_key?: string } } | null)?.data?.file_key
        if (fileKey) {
          const content = JSON.stringify({ file_key: fileKey })
          if (params.replyToMessageId) {
            await client.im.v1.message.reply({
              path: { message_id: params.replyToMessageId },
              data: {
                msg_type: 'file',
                content,
                ...(params.replyInThread ? { reply_in_thread: true } : {})
              }
            })
          } else {
            await client.im.v1.message.create({
              params: { receive_id_type: 'chat_id' },
              data: { receive_id: params.chatId, msg_type: 'file', content }
            })
          }
        }
      } catch (err) {
        logs.warn(
          'feishu',
          `Failed to upload large image file ${path.basename(item.fullPath)}: ${String(err)}`,
          botId
        )
      }
    }
  }

  return {
    cleanedText: cleanedText.replace(/\n{3,}/g, '\n\n').trim(),
    uploadedImages
  }
}
