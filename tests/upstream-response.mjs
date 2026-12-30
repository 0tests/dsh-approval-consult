// Exercise the pinned DSH transcript, verdict parser and failure waterfall.
// Only the surrounding services and model transport are simulated.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { stripTypeScriptTypes } from 'node:module'
import { resolve } from 'node:path'
import vm from 'node:vm'
import { host } from './helpers/host.mjs'

export async function testResponseReview(src) {
  const source = file => readFileSync(resolve(src, file + '.ts'), 'utf8').replaceAll('\r\n', '\n')
  const index = source('index')
  const from = index.indexOf('async function onFailure(')
  const to = index.indexOf('/** Decide every call of one response', from)
  assert.ok(from >= 0 && to > from)
  const helpers = ['policy', 'request', 'verdict', 'texts', 'locales'].map(source)
  const js = stripTypeScriptTypes([...helpers, index.slice(from, to)].join('\n'))
    .replace(/^import .*$/gm, '').replace(/^export /gm, '')
  const cleanups = []
  const h = host({ after: fn => cleanups.unshift(fn) })
  const calls = ['shell', 'run_code'].map((name, i) => ({
    type: 'tool-call', name, id: 'current-' + i, arguments: JSON.stringify({ value: 'scope-' + i }),
  }))
  const message = { role: 'assistant', id: 'response', content: calls }
  const nodes = [
    { message: { role: 'user', id: 'u', content: [{ type: 'text', text: 'Inspect two files' }] } },
    { message: { role: 'assistant', id: 'old', content: [{ ...calls[0], id: 'old-call' }] } },
    { message },
  ]
  const input = { nodes, tools: { tools: [], updates: [] }, facts: { speakers: { u: 'user' } } }
  const approval = {
    overrideOf: () => undefined,
    async request(req) {
      const { callId, toolName, reason } = req
      h.append('approval/asked', { id: 'a', callId, toolName, reason })
      return h.hooks.get('approval/request').fn(req, async () => {
        const { body } = await h.request('/context?sessionId=A&approvalId=a')
        assert.equal(body.pending.response.verified, true)
        assert.deepEqual(body.pending.response.calls.map(c => c.callId), ['current-0', 'current-1'])
        assert.equal(body.reviewer.model, 'deepseek-judge')
        assert.equal(body.reviewer.failed, true)
        assert.equal(body.reviewer.decision, null)
        return 'rejected'
      })
    },
  }
  const api = vm.runInNewContext(js + '\n;({ buildReviewRequest, buildCompactionRequest, reviewPolicy, judgingRulesFor, verdictTool, parseVerdict, onFailure })', {
    HarnessError: Error, approval,
    record: (_session, data) => { h.append('plugin:auto-review/review', data).ignorable = true },
  })
  try {
    const review = api.buildReviewRequest({ ...input, reviewed: message.id, compactionSummary: null })
    assert.deepEqual(Array.from(review.calls, call => call.number), [2, 3])
    const rules = api.judgingRulesFor('deepseek-judge')
    const verdicts = [
      { index: 3, risk: 'high', userApproval: 'forbidden', outcome: 'deny', rationale: 'outside scope' },
      { index: 2, risk: 'low', userApproval: 'direct', outcome: 'allow' },
    ]
    const parsed = api.parseVerdict([{ name: 'verdict', arguments: JSON.stringify({ verdicts }) }], review.calls, rules)
    assert.deepEqual(Array.from(parsed, call => call.outcome), ['allow', 'deny'])
    h.main()
    h.append('step/start', { turn: 1, step: 2 })
    h.append('assistant/message', { message }, true)
    const base = { purpose: 'auto-review', sessionId: 'A', provider: 'mock', tools: [api.verdictTool(rules)], system: api.reviewPolicy(rules) }
    const compaction = api.buildCompactionRequest({ ...input, priorSummary: null })
    await h.capture({ ...base, model: 'compact-only', messages: compaction.messages }, [])
    await h.capture({ ...base, model: 'deepseek-judge', messages: review.messages }, [])
    assert.equal((await h.request('/context?sessionId=A')).body.pending, null)
    const failure = { code: 'INVALID_VERDICT', message: 'invalid review' }
    const result = await api.onFailure(h.agent, message, calls, failure, new AbortController().signal)
    assert.equal(result.kind, 'reject')
    for (const [i, call] of calls.entries()) assert.equal(result.decide(call.id, i + 1).info.code, 'AUTO_REVIEW_USER_REJECTED')
    console.log('DSH response review, compaction isolation, one prompt and two rejected calls OK')
  } finally {
    for (const cleanup of cleanups) await cleanup()
  }
}
