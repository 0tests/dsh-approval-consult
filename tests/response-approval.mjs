import test from 'node:test'
import assert from 'node:assert/strict'
import { host } from './helpers/host.mjs'

const calls = [
  { type: 'tool-call', id: 'first', name: 'shell', arguments: '{"command":"echo first"}' },
  { type: 'tool-call', id: 'second', name: 'run_code', arguments: '{"code":"read(secondFile)"}' },
]
const failure = { code: 'INVALID_VERDICT', message: 'missing second verdict' }
const reason = `The auto-permission reviewer couldn't review 2 tool call(s) in this response: ${failure.message}`
const ask = { id: 'approval', callId: 'first', toolName: 'shell', reason }
const context = '/context?sessionId=A&approvalId=approval'

function response(h, id = 'response', content = calls) {
  h.append('step/start', { turn: 1, step: 2 })
  h.append('assistant/message', { message: { role: 'assistant', id, content } }, true)
  // Only the leader needs to have reached tool dispatch when review starts.
  h.append('tool/call', { callId: 'first', name: 'shell', arguments: calls[0].arguments })
}

function audit(h, overrides = {}) {
  const refs = calls.map(({ id, name }) => ({ callId: id, name }))
  const event = h.append('plugin:auto-review/review', {
    kind: 'failed', message: 'response', calls: refs, attended: true, failure, ...overrides,
  })
  event.ignorable = true
  return event
}

test('a restored response approval shows the complete scope even without a captured reviewer', async t => {
  const h = host(t)
  response(h)
  audit(h)
  h.append('approval/asked', ask)
  const { body } = await h.request(context)
  assert.equal(body.pending.approvalId, ask.id)
  assert.deepEqual(body.pending.response, {
    verified: true, calls: calls.map(({ id, name, arguments: preview }) => ({ callId: id, name, argumentsPreview: preview })),
  })
  assert.equal(body.reviewer.available, false)
  assert.equal(body.reviewer.failed, true)
  assert.equal(body.reviewer.needsClassification, undefined)
  const scope = { sessionId: 'A', consultKey: body.consultKey }
  assert.equal((await h.request('/review', scope)).status, 409)
  assert.equal((await h.request('/ask', { ...scope, target: 'reviewer', question: 'why?' })).status, 409)
})

const user = text => ({ role: 'user', content: [{ type: 'text', text }] })
const transcript = user('<dsh-auto type="agent step" auth="unsafe" round="3">\n' +
  '<tool-call name="shell" index="7">\n</tool-call>\n<tool-call name="run_code" index="8">\n</tool-call>\n</dsh-auto>\n')
const options = {
  sessionId: 'A', provider: 'aux', model: 'judge', reasoningEffort: 'high', purpose: 'auto-review',
  system: 'You are the auto-permission reviewer.', tools: [{ name: 'verdict' }], messages: [transcript],
}

test('live response failure keeps both questions scoped to the whole decision and forwards it once', async t => {
  const h = host(t)
  h.main()
  response(h)
  const sent = []
  h.ctx.llm.stream = async function* (o) { sent.push(o); yield { type: 'text-delta', text: 'answer' } }
  const ctrl = new AbortController()
  await h.capture({ ...options, signal: ctrl.signal }, [{ type: 'text-delta', text: 'invalid reply' }])
  await h.capture({ ...options, messages: [transcript, { role: 'assistant', content: [] }, user('retry feedback')] }, [])
  ctrl.abort()
  audit(h)
  h.append('approval/asked', ask)
  let decisions = 0
  const result = await h.hooks.get('approval/request').fn({ ...ask, agent: h.agent }, async () => {
    decisions++
    const { body } = await h.request(context)
    assert.equal(body.pending.response.calls.length, 2)
    assert.equal(body.reviewer.available, true)
    assert.equal(body.reviewer.failed, true)
    assert.equal(body.reviewer.decision, null)
    assert.equal(body.reviewer.model, 'judge')
    assert.equal(body.reviewer.advisory, false)
    const scope = { sessionId: 'A', consultKey: body.consultKey }
    assert.equal((await h.request('/review', scope)).body.ok, false)
    assert.equal(sent.length, 0)
    for (const target of ['executor', 'reviewer']) {
      assert.equal((await h.request('/ask', { ...scope, target, question: 'What happens?' })).status, 200)
      await new Promise(resolve => setImmediate(resolve))
      const request = sent.at(-1)
      assert.equal(request.purpose, 'approval-consult')
      assert.match(request.messages.at(-1).content[0].text, /整批/)
      assert.match(request.messages.at(-1).content[0].text, /secondFile/)
      assert.equal(request.signal.aborted, false)
    }
    assert.equal(sent[0].model, 'mock')
    assert.equal(sent[1].reasoningEffort, 'high')
    assert.equal(sent[1].model, 'judge')
    assert.deepEqual(sent[1].messages.slice(0, -1), [transcript])
    assert.equal(sent[1].tools, undefined)
    return 'rejected'
  })
  assert.equal(result, 'rejected')
  assert.equal(decisions, 1)
  const history = (await h.request('/history?sessionId=A')).body.items
  assert.equal(history.length, 1)
  assert.equal(history[0].response.calls.length, 2)
  assert.equal(history[0].outcome, 'rejected')
})

for (const [label, change] of [
  ['card text alone', (h, event) => { event.ignorable = false }],
  ['wrong message', (h, event) => { event.data.message = 'earlier' }],
  ['partial list', (h, event) => { event.data.calls.pop() }],
  ['wrong order', (h, event) => { event.data.calls.reverse() }],
  ['unattended failure', (h, event) => { event.data.attended = false }],
  ['decision already recorded', h => { audit(h, { kind: 'user-decision', decision: 'rejected' }) }],
  ['different step', h => { h.append('step/end', {}); response(h) }],
  ['second ask for one failure', h => { h.append('approval/asked', { ...ask, id: 'first-ask' }) }],
  ['inherited review', (h, event) => { h.session.isOwnSeq = seq => seq > event.seq }],
]) {
  test(`cannot borrow a response scope from ${label}`, async t => {
    const h = host(t)
    h.main()
    response(h)
    await h.capture(options, [])
    change(h, audit(h))
    h.append('approval/asked', ask)
    const { body } = await h.request(context)
    assert.deepEqual(body.pending.response, { verified: false, calls: [] })
    assert.equal(body.reviewer.available, false)
    assert.equal(body.reviewer.model, undefined)
    assert.doesNotMatch(JSON.stringify(body), /secondFile/)
  })
}

test('reused call IDs never transfer a reviewer or a response across steps', async t => {
  const h = host(t)
  response(h)
  await h.capture(options, [])
  h.append('step/end', {})
  response(h, 'new')
  audit(h, { message: 'new' })
  h.append('approval/asked', ask)
  const { body } = await h.request(context)
  assert.equal(body.pending.response.verified, true)
  assert.equal(body.reviewer.available, false)
  assert.equal(body.reviewer.model, undefined)
  assert.equal((await h.request('/context?sessionId=A&callId=second')).body.pending, null)
})

test('denied, exempt and unattended responses cannot create consultations', async t => {
  const h = host(t)
  h.main()
  for (const kind of ['reviewed', 'exempt', 'failed']) {
    response(h, kind)
    if (kind !== 'exempt') await h.capture({ ...options }, [])
    const event = audit(h, { kind, message: kind, attended: false })
    if (kind === 'reviewed') event.data.calls[1].outcome = 'deny'
    assert.equal((await h.request('/context?sessionId=A&callId=first')).body.pending, null)
    assert.equal((await h.request('/ask', { sessionId: 'A', callId: 'first', question: 'why?' })).status, 409)
    h.append('step/end', {})
  }
})

test('disabling the reviewer still exposes every call and marks a long preview as incomplete', async t => {
  const h = host(t, { reviewerMode: 'off' })
  h.main()
  response(h, 'response', [{ ...calls[0], arguments: 'x'.repeat(12000) }, calls[1]])
  audit(h)
  h.append('approval/asked', ask)
  const { body } = await h.request(context)
  assert.equal(body.reviewer, null)
  assert.match(body.pending.response.calls[0].argumentsPreview, /…$/)
  assert.match(body.executor.argumentsPreview, /secondFile/)
  assert.ok(body.executor.argumentsPreview.length < 4000)
})
