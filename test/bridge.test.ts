import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import {
  extractTextFromContent,
  parseFeishuMessageEvent
} from '../src/worker/feishu/messageParser.ts'
import { MessageDeduper } from '../src/worker/feishu/dedupe.ts'
import {
  evaluateTriggerRules,
  isBotAdmin,
  parseBuiltinCommand
} from '../src/worker/rules/ruleEngine.ts'
import { makeSessionKey, SessionStore } from '../src/worker/session/sessionStore.ts'
import { spawnCli } from '../src/worker/agents/cliRunner.ts'
import { validateBotCreateInput, ValidationError } from '../src/shared/validation.ts'
import { DEFAULT_TRIGGER_RULES, type BotConfig } from '../src/shared/types.ts'

function makeBot(overrides: Partial<BotConfig> = {}): BotConfig {
  return {
    id: 'bot-1',
    name: 'DevBot',
    description: '',
    botOpenId: 'ou_bot_123',
    domain: 'feishu',
    appId: 'cli_test123',
    enabled: true,
    systemPrompt: '',
    agentId: 'claude',
    model: '',
    cwd: '/tmp',
    triggers: { ...DEFAULT_TRIGGER_RULES, ...(overrides.triggers ?? {}) },
    replyStyle: 'stream',
    safetyMode: 'confirm',
    timeoutSec: 60,
    maxConcurrency: 2,
    maxHistoryTurns: 3,
    createdAt: 1,
    updatedAt: 1,
    ...overrides
  }
}

describe('Feishu messageParser', () => {
  it('parses plain text and strips @mention placeholders', () => {
    const parsed = parseFeishuMessageEvent(
      {
        sender: { sender_type: 'user', sender_id: { open_id: 'ou_user_1' } },
        message: {
          message_id: 'om_1',
          chat_id: 'oc_group_1',
          chat_type: 'group',
          message_type: 'text',
          content: JSON.stringify({ text: '@_user_1 请帮我排查 build 失败' }),
          mentions: [{ key: '@_user_1', id: { open_id: 'ou_bot_123' }, name: 'DevBot' }]
        }
      },
      'ou_bot_123',
      'DevBot'
    )
    assert.ok(parsed)
    assert.equal(parsed.mentionedBot, true)
    assert.equal(parsed.cleanText, '请帮我排查 build 失败')
    assert.equal(parsed.chatType, 'group')
  })

  it('parses Feishu post (rich text) envelopes', () => {
    const postJson = JSON.stringify({
      zh_cn: {
        title: '报错信息',
        content: [
          [
            { tag: 'text', text: '查看 ' },
            { tag: 'a', text: 'PR #42', href: 'https://example.com/pr/42' }
          ],
          [{ tag: 'code_block', text: 'npm test' }]
        ]
      }
    })
    const text = extractTextFromContent('post', postJson)
    assert.match(text, /报错信息/)
    assert.match(text, /PR #42 \(https:\/\/example\.com\/pr\/42\)/)
    assert.match(text, /npm test/)
  })

  it('ignores non-user (bot/app) sender events', () => {
    const parsed = parseFeishuMessageEvent({
      sender: { sender_type: 'app', sender_id: { open_id: 'ou_bot_123' } },
      message: {
        message_id: 'om_2',
        chat_id: 'oc_1',
        chat_type: 'p2p',
        message_type: 'text',
        content: JSON.stringify({ text: 'echo' })
      }
    })
    assert.equal(parsed, null)
  })
})

describe('MessageDeduper', () => {
  it('rejects duplicate message IDs within TTL and allows after expiry', () => {
    const deduper = new MessageDeduper(1000, 3)
    assert.equal(deduper.markIfNew('m1', 100), true)
    assert.equal(deduper.markIfNew('m1', 500), false)
    assert.equal(deduper.markIfNew('m1', 1200), true)
  })

  it('evicts oldest entries beyond maxEntries', () => {
    const deduper = new MessageDeduper(60_000, 2)
    assert.equal(deduper.markIfNew('a', 1), true)
    assert.equal(deduper.markIfNew('b', 2), true)
    assert.equal(deduper.markIfNew('c', 3), true)
    assert.equal(deduper.size, 2)
    assert.equal(deduper.markIfNew('a', 4), true)
  })
})

describe('RuleEngine', () => {
  const baseMsg = {
    messageId: 'om_1',
    chatId: 'oc_group_1',
    chatType: 'group' as const,
    senderOpenId: 'ou_alice',
    messageType: 'text',
    rawText: 'hi',
    cleanText: 'hi',
    mentions: [],
    mentionedBot: true,
    createTime: 1
  }

  it('enforces whitelistOnly by default and respects deny lists first', () => {
    const bot = makeBot({
      triggers: {
        ...DEFAULT_TRIGGER_RULES,
        whitelistOnly: true,
        allowUsers: ['ou_alice'],
        denyUsers: ['ou_alice']
      }
    })
    const res = evaluateTriggerRules(bot, baseMsg)
    assert.equal(res.allowed, false)
    assert.equal(res.reason, 'sender_denied')
  })

  it('allows whitelisted users in group when mentioned, blocks when not mentioned', () => {
    const bot = makeBot({
      triggers: {
        ...DEFAULT_TRIGGER_RULES,
        whitelistOnly: true,
        allowUsers: ['ou_alice'],
        groupRequireMention: true
      }
    })
    assert.equal(evaluateTriggerRules(bot, baseMsg).allowed, true)
    assert.equal(evaluateTriggerRules(bot, { ...baseMsg, mentionedBot: false }).allowed, false)
  })

  it('parses built-in commands and checks admin permission', () => {
    assert.deepEqual(parseBuiltinCommand('/help'), { kind: 'help' })
    assert.deepEqual(parseBuiltinCommand('/reset'), { kind: 'reset' })
    assert.deepEqual(parseBuiltinCommand('/status'), { kind: 'status' })
    assert.deepEqual(parseBuiltinCommand('/agent codex'), { kind: 'agent', targetAgent: 'codex' })
    assert.deepEqual(parseBuiltinCommand('/model gpt-5.4'), {
      kind: 'model',
      targetModel: 'gpt-5.4'
    })
    assert.equal(parseBuiltinCommand('hello world'), null)

    const bot = makeBot({
      triggers: { ...DEFAULT_TRIGGER_RULES, adminUsers: ['ou_admin'] }
    })
    assert.equal(isBotAdmin(bot, 'ou_admin'), true)
    assert.equal(isBotAdmin(bot, 'ou_guest'), false)
  })
})

describe('SessionStore', () => {
  it('stores turns, trims to maxHistoryTurns, builds context, and clears cleanly', async () => {
    const store = new SessionStore()
    const key = makeSessionKey('p2p', 'oc_1', 'ou_alice')
    assert.equal(key, 'p2p:ou_alice')

    for (let i = 1; i <= 4; i++) {
      await store.appendTurn({
        botId: 'bot-1',
        sessionKey: key,
        chatId: 'oc_1',
        chatType: 'p2p',
        senderOpenId: 'ou_alice',
        userText: `Q${i}`,
        assistantText: `A${i}`,
        maxHistoryTurns: 2
      })
    }

    const rec = store.get('bot-1', key)
    assert.ok(rec)
    assert.equal(rec.turns.length, 4) // 2 turns * 2 messages
    assert.equal(rec.turns[0]?.content, 'Q3')
    assert.equal(rec.turns[3]?.content, 'A4')

    const prompt = store.buildPromptWithContext('bot-1', key, 'Q5')
    assert.match(prompt, /User: Q3/)
    assert.match(prompt, /Assistant: A4/)
    assert.match(prompt, /Current user message:\nQ5/)

    await store.clear('bot-1', key)
    assert.equal(store.get('bot-1', key), undefined)
  })
})

describe('CLI runner timeout & AbortSignal cancellation', () => {
  it('cancels a long-running child process when AbortSignal fires', async () => {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), 120)
    const started = Date.now()
    try {
      const res = await spawnCli({
        binaryPath: process.execPath,
        args: ['-e', 'setTimeout(() => console.log("late"), 10000)'],
        signal: controller.signal
      })
      assert.equal(res.aborted, true)
      assert.ok(Date.now() - started < 4000)
    } finally {
      clearTimeout(timer)
    }
  })
})

describe('Protocol runtime validation', () => {
  it('rejects invalid domain or missing appSecret', () => {
    assert.throws(
      () =>
        validateBotCreateInput({
          name: 'Bot',
          domain: 'invalid',
          appId: 'cli_123',
          appSecret: 'sec_123'
        }),
      ValidationError
    )
    assert.throws(
      () =>
        validateBotCreateInput({
          name: 'Bot',
          domain: 'feishu',
          appId: 'cli_123',
          appSecret: ''
        }),
      ValidationError
    )
  })
})
