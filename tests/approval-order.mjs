// Use the Cordis bundled with the matching DSH browser test dependencies.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { resolve } from 'node:path'
import { test } from 'node:test'
import { host } from './helpers/host.mjs'

const require = createRequire(resolve(process.argv[2] ?? '.test-browser', 'package.json'))
const { Context } = require('@deepseek-ai/cordis')

test('the first approval responder can immediately consult the pending tool and return its own decision', async (t) => {
  const bus = new Context()
  const path = '/context?sessionId=A&callId=cmd'
  const args = { command: 'git status' }
  let consultKey
  // Existing responders can terminate either waterfall without forwarding it.
  // Omit audit events so log reconstruction cannot mask a missed listener.
  bus.on('tools/pre-execute', ({ agent, name, callId }) =>
    bus.waterfall('approval/request', { agent, toolName: name, callId }, () => assert.fail('unhandled approval')))
  bus.on('approval/request', async () => {
    const { status, body } = await h.request(path)
    assert.equal(status, 200)
    assert.ok(body.pending, 'the approval must be registered before the responder runs')
    assert.equal(body.pending.resolved, false)
    consultKey = body.consultKey
    assert.deepEqual(JSON.parse(body.executor.argumentsPreview), args)
    return 'rejected'
  })
  const h = host(t, {}, { services: { on: bus.on.bind(bus) } })
  const outcome = await bus.waterfall('tools/pre-execute',
    { agent: h.agent, name: 'pwsh', callId: 'cmd', arguments: args }, () => assert.fail('unexpected execution'))
  assert.equal(outcome, 'rejected')
  const { body } = await h.request('/context?sessionId=A&consultKey=' + encodeURIComponent(consultKey))
  assert.equal(body.pending.resolved, true)
  assert.equal(body.pending.outcome, 'rejected')
})
