import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import type * as Lark from '@larksuiteoapi/node-sdk'
import {
  buildConfirmCard,
  buildReplyCard,
  downgradeCardJsonToV1,
  isCardV2Disabled,
  normalizeMarkdownForV1,
  sendCardReply
} from '../src/worker/feishu/cardBuilder.ts'

describe('normalizeMarkdownForV1', () => {
  it('turns headings into bold marker lines', () => {
    const input = '# 一级标题\n## 二级标题\n### 三级标题'
    assert.equal(
      normalizeMarkdownForV1(input),
      '**▍一级标题**\n**▍二级标题**\n**▍三级标题**'
    )
  })

  it('wraps markdown tables in a fenced code block', () => {
    const input = [
      '| 项目 | 数量 | 状态 |',
      '| --- | ---: | :---: |',
      '| 构建 | 12 | 通过 |',
      '| 测试 | 30 | 通过 |'
    ].join('\n')
    assert.equal(
      normalizeMarkdownForV1(input),
      [
        '```',
        '| 项目 | 数量 | 状态 |',
        '| --- | ---: | :---: |',
        '| 构建 | 12 | 通过 |',
        '| 测试 | 30 | 通过 |',
        '```'
      ].join('\n')
    )
  })

  it('replaces block quote markers with ▎', () => {
    assert.equal(normalizeMarkdownForV1('> 引用内容'), '▎引用内容')
    assert.equal(normalizeMarkdownForV1('> 外层\n>> 内层'), '▎外层\n▎▎内层')
  })

  it('handles a mixed document without touching fenced code', () => {
    const input = [
      '# 报告',
      '',
      '> 结论先行',
      '',
      '```ts',
      '# 代码里的注释不是标题',
      'const x = 1',
      '```',
      '',
      '| A | B | C |',
      '|---|:-:|--:|',
      '| 1 | 2 | 3 |',
      '',
      '- 列表项',
      '1. 有序项',
      '普通段落'
    ].join('\n')
    assert.equal(
      normalizeMarkdownForV1(input),
      [
        '**▍报告**',
        '',
        '▎结论先行',
        '',
        '```ts',
        '# 代码里的注释不是标题',
        'const x = 1',
        '```',
        '',
        '```',
        '| A | B | C |',
        '|---|:-:|--:|',
        '| 1 | 2 | 3 |',
        '```',
        '',
        '- 列表项',
        '1. 有序项',
        '普通段落'
      ].join('\n')
    )
  })

  it('recognizes alignment-colon delimiters without surrounding blank lines', () => {
    const input = '前文\n| A | B |\n|:---|---:|\n| 1 | 2 |\n后文'
    assert.equal(
      normalizeMarkdownForV1(input),
      '前文\n```\n| A | B |\n|:---|---:|\n| 1 | 2 |\n```\n后文'
    )
  })

  it('keeps consecutive tables in one fenced block', () => {
    const input = [
      '| A | B |',
      '|:--|--:|',
      '| 1 | 2 |',
      '| C | D |',
      '|:--|--:|',
      '| 3 | 4 |'
    ].join('\n')
    assert.equal(normalizeMarkdownForV1(input), ['```', input, '```'].join('\n'))
  })

  it('trims trailing whitespace on headings', () => {
    assert.equal(normalizeMarkdownForV1('# 标题   \n## 子标题\t'), '**▍标题**\n**▍子标题**')
  })
})

async function withCardV1Env<T>(
  value: string | undefined,
  fn: () => Promise<T> | T
): Promise<T> {
  const previous = process.env.FEISHU_CARD_V1
  if (value === undefined) delete process.env.FEISHU_CARD_V1
  else process.env.FEISHU_CARD_V1 = value
  try {
    return await fn()
  } finally {
    if (previous === undefined) delete process.env.FEISHU_CARD_V1
    else process.env.FEISHU_CARD_V1 = previous
  }
}

describe('card JSON versions', () => {
  it('defaults to 2.0 cards', async () => {
    await withCardV1Env(undefined, () => {
      const card = JSON.parse(
        buildReplyCard({
          title: 'Bot',
          body: '# 标题\n\n| A | B |\n| --- | --- |\n| 1 | 2 |',
          status: 'done',
          footer: 'Claude · 1.2s'
        })
      )
      assert.equal(card.schema, '2.0')
      assert.deepEqual(card.config, { wide_screen_mode: true, update_multi: true })
      assert.equal(card.elements, undefined)
      assert.equal(card.body.elements[0].content, '# 标题\n\n| A | B |\n| --- | --- |\n| 1 | 2 |')
      assert.equal(card.body.elements[1].tag, 'markdown')
      assert.match(card.body.elements[1].content, /Claude · 1\.2s/)
    })
  })

  it('forces 1.0 cards with normalized markdown when FEISHU_CARD_V1=1', async () => {
    await withCardV1Env('1', () => {
      const card = JSON.parse(
        buildReplyCard({
          title: 'Bot',
          body: '# 标题\n\n| A | B |\n| --- | --- |\n| 1 | 2 |',
          status: 'done',
          footer: 'Claude · 1.2s'
        })
      )
      assert.equal(card.schema, undefined)
      assert.deepEqual(card.config, { wide_screen_mode: true, update_multi: true })
      assert.equal(
        card.elements[0].content,
        '**▍标题**\n\n```\n| A | B |\n| --- | --- |\n| 1 | 2 |\n```'
      )
      assert.equal(card.elements[1].tag, 'note')
      assert.equal(card.elements[1].elements[0].content, 'Claude · 1.2s')
    })
    await withCardV1Env('true', () => {
      assert.equal(
        JSON.parse(buildReplyCard({ title: 'Bot', body: 'x', status: 'done' })).schema,
        undefined
      )
    })
  })

  it('downgrades a 2.0 card to a 1.0 card with normalized markdown', async () => {
    await withCardV1Env(undefined, () => {
      const v2 = buildReplyCard({ title: 'Bot', body: '# 标题\n\n> 引用', status: 'done' })
      assert.equal(JSON.parse(v2).schema, '2.0')
      const v1 = JSON.parse(downgradeCardJsonToV1(v2))
      assert.equal(v1.schema, undefined)
      assert.deepEqual(v1.config, { wide_screen_mode: true, update_multi: true })
      assert.equal(v1.elements[0].content, '**▍标题**\n\n▎引用')
    })
  })

  it('keeps confirm cards on 1.0', () => {
    const card = JSON.parse(
      buildConfirmCard({
        agentName: 'Claude',
        cwd: '/tmp',
        promptPreview: 'do it',
        token: 't',
        botId: 'b'
      })
    )
    assert.equal(card.schema, undefined)
    assert.ok(Array.isArray(card.elements))
    assert.ok(card.elements.some((el: { tag?: string }) => el.tag === 'action'))
  })

  // Runs last: a successful 1.0 fallback flips the module-wide 2.0 latch.
  it('retries a rejected 2.0 send as 1.0 and remembers the downgrade', async () => {
    await withCardV1Env(undefined, async () => {
      const sent: string[] = []
      const client = {
        im: {
          v1: {
            message: {
              create: async (req: { data: { content: string } }) => {
                sent.push(req.data.content)
                if (sent.length === 1) throw new Error('200861 card content is invalid')
                return { data: { message_id: 'om_ok' } }
              }
            }
          }
        }
      } as unknown as Lark.Client
      const warnings: string[] = []
      const messageId = await sendCardReply(client, {
        chatId: 'oc_1',
        cardJson: buildReplyCard({ title: 'Bot', body: '# 标题', status: 'done' }),
        onWarn: (message) => warnings.push(message)
      })

      assert.equal(messageId, 'om_ok')
      assert.equal(sent.length, 2)
      assert.equal(JSON.parse(sent[0]!).schema, '2.0')
      const retried = JSON.parse(sent[1]!)
      assert.equal(retried.schema, undefined)
      assert.equal(retried.elements[0].content, '**▍标题**')
      assert.equal(warnings.length, 1)
      assert.equal(isCardV2Disabled(), true)
      assert.equal(
        JSON.parse(buildReplyCard({ title: 'Bot', body: 'x', status: 'done' })).schema,
        undefined
      )
    })
  })
})