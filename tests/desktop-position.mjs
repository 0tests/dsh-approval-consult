import assert from 'node:assert/strict'
import { resolve } from 'node:path'

// Use the published DSH approval/request listener, composer takeover, card and
// PendingApproval. Only the surrounding session/slot services and tool call are fixtures.
function desktopHost() {
  const titlebar = new EventTarget()
  titlebar.getTitlebarAreaRect = () => new DOMRect(0, 0, innerWidth - 138, 42)
  Object.defineProperty(navigator, 'windowControlsOverlay', { value: titlebar })
  const entries = new Map(), dictionaries = new Map(), listeners = new Set()
  const pending = new Map(), binding = { props: { sessionId: 'A' } }
  const t = ns => key => dictionaries.get(ns)?.[key] ?? key
  let onRequest, composer
  window.decisions = []
  window.startApproval = (callId = 'call-1') => {
    onRequest({ callId, toolName: 'shell', reason: '确认执行命令' }, () => {}).then(result => window.decisions.push(result))
  }
  function renderComposer() {
    composer ??= ReactDOM.createRoot(document.querySelector('[data-composer-seat]'))
    const entry = entries.get('conversation.composer')
    const matched = entry.options.select({ pendingInteraction: pending.get('A') })
    const renderFactorySlot = (slot, props) => React.createElement(entries.get(slot).render, {
      ...props, t: t('approval'), useDocumentPortal: () => React.Fragment, renderSlot: () => null,
    })
    composer.render(matched ? React.createElement(entry.render, { matched, t: t('approval'), renderFactorySlot })
      : React.createElement('textarea', { 'data-composer-input': '' }))
    for (const notify of listeners) notify()
  }
  window.__ModuleLoader__ = { load(def) {
    const primitives = { Button: 'button', StateDot: 'span' }
    const plugin = def.factory(id => id === '@deepseek-ai/dsh-client-ui-primitives/client' ? primitives : window.require(id))
    for (const sheet of Object.values(def.meta?.().stylesheets ?? {})) {
      const style = document.createElement('style')
      style.textContent = sheet.text({})
      document.head.appendChild(style)
    }
    function register(options, render) {
      entries.set(options.name, { options, render })
      if (options.name === 'shell.overlay') ReactDOM.createRoot(document.querySelector('#overlay')).render(render({}))
      return () => entries.delete(options.name)
    }
    plugin.apply({
      effect: fn => fn(), inject() {},
      locale: { register(ns, lang, dict) { if (lang === 'zh' || lang.zh) dictionaries.set(ns, dict ?? lang.zh); return () => {} }, bind: t, resolveText: text => text },
      slots: { inject: (_, fn) => fn(), register, registerFactory: register },
      sessions: { scopeOf: () => 'A' }, remote: { $on(_, fn) { onRequest = fn } },
      uiSession: {
        adapter: { current: { getSnapshot: () => binding, subscribe: () => () => {} } },
        pendingInteractions: { getSnapshot: () => pending, subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn) } },
        registerPendingInteraction: () => card => {
          pending.set('A', card); renderComposer()
          return () => { pending.delete('A'); renderComposer() }
        },
      },
    })
  } }
}

export async function testDesktopPosition(browser, base, require, output) {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } })
  const page = await context.newPage()
  page.setDefaultTimeout(5000)
  const errors = []
  page.on('pageerror', e => { errors.push(String(e)); console.error(e) })
  page.on('console', msg => { if (msg.type() === 'error') console.error(msg.text()) })
  await page.context().addInitScript(desktopHost)
  await page.context().route('**/official-approval.js', route => route.fulfill({
    path: require.resolve('@deepseek-ai/dsh-client-ui-approval/client'), contentType: 'text/javascript',
  }))
  await page.context().route('**/desktop', route => route.fulfill({ contentType: 'text/html; charset=utf-8', body: `
    <!doctype html><meta name="viewport" content="width=device-width,initial-scale=1">
    <style>
      body{margin:0;font:16px system-ui;--dsh-composer-side-clearance:0px;--dsh-chat-content-width:750px}
      header{position:fixed;inset:0 0 auto;height:40px;-webkit-app-region:drag}
      [data-conversation-session]{position:fixed;left:23%;right:4%;bottom:20px}
      #overlay{position:fixed;inset:0;pointer-events:none}
      #overlay .ac-root{pointer-events:auto}
    </style>
    <header></header><main data-conversation-session="A"><div data-composer-dock hidden></div><div data-composer-seat></div></main><div id="overlay"></div>
    <script src="/react.js"></script><script src="/official-approval.js"></script><script src="/client.js"></script>` }))
  const wrap = page.locator('[data-approval-consult-pill]')
  const handle = page.locator('.ac-pill')
  const button = name => page.getByRole('button', { name, exact: true })
  const menu = page.getByRole('menu', { name: '咨询入口选项' })
  const moveItem = menu.getByRole('menuitem', { name: '调整位置' })
  const gotIt = button('知道了')
  const learned = () => page.evaluate(() => localStorage.getItem('dsh-approval-consult.position-tip.v1'))
  const focused = loc => loc.evaluate(el => el === document.activeElement)
  async function edit() {
    await handle.click({ button: 'right' })
    await moveItem.click()
    assert.ok(await focused(handle))
  }
  async function idle() {
    assert.equal(await wrap.locator('button').count(), 1)
    assert.equal(await wrap.locator('.ac-pill-text').innerText(), '审批有疑问？')
    assert.equal(await wrap.getByText('调整位置').count(), 0)
    assert.equal(await menu.count(), 0)
    assert.equal(await page.locator('.ac-root').count(), 0)
  }
  const box = async locator => { const b = await locator.boundingBox(); assert.ok(b); return b }
  const settle = () => page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))))
  const checkDefault = async () => {
    const a = await box(page.locator('[data-approval-key]')), p = await box(wrap)
    assert.ok(Math.abs(a.y - p.y - p.height - 6) < 2, 'default is just above the active composer')
    assert.ok(Math.abs(a.x + a.width / 2 - p.x - p.width / 2) < 2, 'centered on the conversation column')
  }
  async function dragTo(x, y) {
    const b = await box(handle)
    await page.mouse.move(b.x + 15, b.y + 12)
    await page.mouse.down()
    await page.mouse.move(x + 15, y + 12, { steps: 8 })
    await page.mouse.up()
  }
  try {
    await page.goto(base + '/desktop')
    assert.equal(await wrap.count(), 0)
    assert.equal(await gotIt.count(), 0)
    // Constrain available space before the first approval is rendered.
    const obstruction = await page.addStyleTag({ content: '[data-approval-key]{position:fixed!important;inset:0!important;width:100vw!important;height:100vh!important;box-sizing:border-box}' })
    await page.evaluate(() => window.startApproval())
    await handle.waitFor()
    await settle()
    assert.equal(await gotIt.isVisible(), false)
    assert.equal(await learned(), null, 'no impression while the tip cannot fit')
    await obstruction.evaluate(el => el.remove())
    await gotIt.waitFor()
    await checkDefault()
    assert.equal(await learned(), '1', 'visible impression is stored before any click')
    assert.ok(!(await focused(handle)) && !(await focused(gotIt)), 'teaching does not take focus')
    const tip = await box(page.locator('.ac-position-tip')), card = await box(page.locator('[data-approval-key]'))
    assert.ok(tip.y + tip.height <= card.y || tip.x + tip.width <= card.x || tip.x >= card.x + card.width || tip.y >= card.y + card.height)
    assert.equal(await page.locator('[data-composer-dock]').isVisible(), false)
    await page.screenshot({ path: resolve(output, 'desktop-default.png') })
    await page.locator('[data-approval-key] button').last().click()
    await wrap.waitFor({ state: 'detached' })
    await page.evaluate(() => window.startApproval('next'))
    await handle.waitFor()
    await idle()
    assert.equal(await learned(), '1')
    assert.deepEqual(await page.evaluate(() => window.decisions), ['allowed-once'])
    await page.reload()
    await page.evaluate(() => window.startApproval())
    await handle.waitFor()
    await idle()

    await handle.click()
    await page.locator('.ac-input:enabled').waitFor()
    await button('关闭').click()
    await idle()

    // Recreate the stored preference of a v1.4.0 client upgrading in place.
    const legacy = '{"x":0.27,"y":0.42}'
    await page.evaluate(value => {
      localStorage.removeItem('dsh-approval-consult.position-tip.v1')
      localStorage.setItem('dsh-approval-consult.pill-position.v1', value)
    }, legacy)
    await page.reload()
    await page.evaluate(() => window.startApproval())
    await gotIt.waitFor()
    const oldPosition = await box(wrap)
    assert.ok(Math.abs(oldPosition.x - (6 + 0.27 * (1440 - 12 - oldPosition.width))) < 1)
    assert.ok(Math.abs(oldPosition.y - (6 + 0.42 * (900 - 12 - oldPosition.height))) < 1)
    await gotIt.press('Enter')
    assert.ok(await focused(handle))
    assert.equal(await learned(), '1')

    await handle.click({ button: 'right' })
    assert.ok(await focused(moveItem))
    await page.screenshot({ path: resolve(output, 'desktop-position-menu.png') })
    await page.keyboard.press('ArrowDown')
    assert.ok(await focused(menu.getByRole('menuitem', { name: '本次审批不再提示' })))
    await page.keyboard.press('Escape')
    await idle()
    assert.ok(await focused(handle))
    await handle.press('ContextMenu')
    assert.ok(await focused(moveItem))
    const decision = await box(page.locator('[data-approval-key] button').last())
    await page.mouse.click(decision.x + decision.width / 2, decision.y + decision.height / 2)
    await idle()
    assert.ok(await focused(handle))
    assert.deepEqual(await page.evaluate(() => window.decisions), [], 'clicking outside only closes the menu')
    await handle.press('Shift+F10')
    assert.ok(await focused(moveItem))
    await page.keyboard.press('Enter')
    assert.ok(await focused(handle))
    assert.equal(await learned(), '1')
    assert.equal(await page.evaluate(() => localStorage.getItem('dsh-approval-consult.pill-position.v1')), legacy)
    await button('恢复默认').focus()
    await page.keyboard.press('Escape')
    await idle()
    assert.ok(await focused(handle))
    await handle.press('Shift+F10')
    await page.keyboard.press('Tab')
    await idle()

    await edit()
    await dragTo(137, 271)
    let pos = await box(wrap)
    assert.ok(Math.abs(pos.x - 137) < 5 && Math.abs(pos.y - 271) < 5, 'free placement in sidebar')
    await handle.press('ArrowRight')
    assert.equal((await box(wrap)).x, pos.x + 8)
    await button('完成').click()
    await idle()
    assert.ok(await focused(handle))
    pos = await box(wrap)
    assert.equal(await page.locator('.ac-root').count(), 0)
    assert.deepEqual(await page.evaluate(() => window.decisions), [])

    await page.reload()
    await page.evaluate(() => window.startApproval())
    await handle.waitFor()
    assert.deepEqual(await box(wrap), pos, 'survives a page reload and fresh approval')
    await edit()
    await dragTo(525, -80)
    await button('完成').click()
    assert.ok((await box(wrap)).y < 10)
    const titlebarHit = await handle.evaluate(el => {
      const r = el.getBoundingClientRect()
      return { region: getComputedStyle(el.parentElement).webkitAppRegion, drag: getComputedStyle(document.querySelector('header')).webkitAppRegion,
        target: el.contains(document.elementFromPoint(r.x + 8, r.y + 8)) }
    })
    assert.deepEqual(titlebarHit, { region: 'no-drag', drag: 'drag', target: true })
    // Windows rc.2 moves the caption menu to make room for New Session.
    // Only its position changes, so a ResizeObserver alone will miss this.
    const captionStyle = await page.addStyleTag({ content: `
      [data-windows-menu]{position:fixed;top:0;left:48px;height:42px;width:240px}
      html[data-windows-sidebar-collapsed] [data-windows-menu]{left:84px}
    ` })
    await page.evaluate(() => {
      const bar = document.createElement('div')
      bar.dataset.windowsMenu = ''
      document.body.append(bar)
    })
    const caption = page.locator('[data-windows-menu]')
    const clearCaption = async () => {
      const bar = await box(caption), pill = await box(wrap)
      assert.ok(pill.x >= bar.x + bar.width || pill.y >= bar.y + bar.height, 'caption menu and left controls remain usable')
    }
    await edit()
    await dragTo(305, 6)
    await button('完成').click()
    await settle()
    const preferred = await box(wrap)
    assert.ok(preferred.x > 288 && preferred.x < 324 && preferred.y < 10)
    await page.evaluate(() => document.documentElement.toggleAttribute('data-windows-sidebar-collapsed', true))
    await settle()
    await clearCaption()
    await page.evaluate(() => document.documentElement.removeAttribute('data-windows-sidebar-collapsed'))
    await settle()
    assert.deepEqual(await box(wrap), preferred, 'expanding the sidebar restores the preferred position')
    await edit()
    await dragTo(8, 6)
    await button('完成').click()
    await settle()
    await clearCaption()
    await caption.evaluate(el => el.remove())
    await captionStyle.evaluate(el => el.remove())
    await handle.click()
    await page.locator('.ac-input:enabled').waitFor()
    assert.deepEqual(await page.evaluate(() => window.decisions), [], 'opening consultation leaves approval pending')
    await button('关闭').click()
    await handle.waitFor()
    await edit()
    await dragTo(5000, -80)
    const atCaption = await box(wrap)
    assert.ok(atCaption.x + atCaption.width <= 1440 - 138 || atCaption.y >= 42, 'OS window controls remain usable')
    await dragTo(5000, 5000)
    await button('完成').click()
    const widePosition = await box(wrap)
    const stored = () => page.evaluate(() => localStorage.getItem('dsh-approval-consult.pill-position.v1'))
    const preference = await stored()
    await page.setViewportSize({ width: 610, height: 390 })
    const cdp = await page.context().newCDPSession(page)
    await cdp.send('Emulation.setPageScaleFactor', { pageScaleFactor: 1.5 })
    await settle()
    const v = await page.evaluate(() => ({ x: visualViewport.offsetLeft, y: visualViewport.offsetTop, w: visualViewport.width, h: visualViewport.height }))
    assert.ok(v.w < 610, 'visual viewport actually zoomed')
    const p = await box(wrap)
    assert.ok(p.x >= v.x && p.y >= v.y && p.x + p.width <= v.x + v.w + 1 && p.y + p.height <= v.y + v.h + 1)
    assert.equal(await stored(), preference)
    await cdp.send('Emulation.setPageScaleFactor', { pageScaleFactor: 1 })
    await page.reload()
    await page.evaluate(() => window.startApproval())
    await handle.waitFor()
    await page.setViewportSize({ width: 1440, height: 900 })
    await settle()
    assert.deepEqual(await box(wrap), widePosition, 'enlarging restores the saved spot even after a reload while small')
    await page.reload()
    await page.evaluate(() => window.startApproval())
    await handle.waitFor()
    assert.deepEqual(await box(wrap), widePosition)
    await edit()
    const allow = page.locator('[data-approval-key] button').last()
    const a = await box(allow)
    await dragTo(a.x, a.y)
    const drop = await box(wrap)
    assert.ok(drop.x + drop.width <= a.x || drop.x >= a.x + a.width || drop.y + drop.height <= a.y || drop.y >= a.y + a.height)
    assert.deepEqual(await page.evaluate(() => window.decisions), [])
    await button('恢复默认').click()
    assert.ok(await focused(handle))
    await checkDefault()
    assert.equal(await stored(), null)
    await page.reload()
    await page.evaluate(() => window.startApproval())
    await handle.waitFor()
    await checkDefault()
    // Real Chromium touch input: holding summons options; release must not activate the launcher.
    await cdp.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 1 })
    const h = await box(handle)
    const touchPoints = [{ x: h.x + h.width / 2, y: h.y + h.height / 2 }]
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints })
    await moveItem.waitFor()
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
    assert.ok(await moveItem.isVisible())
    assert.equal(await page.locator('.ac-root').count(), 0)
    await page.keyboard.press('Escape')
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints })
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
    await page.locator('.ac-input:enabled').waitFor()
    assert.deepEqual(await page.evaluate(() => window.decisions), [])
    await button('关闭').click()
    await cdp.send('Emulation.setTouchEmulationEnabled', { enabled: false })
    await handle.click({ button: 'right' })
    await menu.getByRole('menuitem', { name: '本次审批不再提示' }).click()
    await wrap.waitFor({ state: 'detached' })
    assert.deepEqual(await page.evaluate(() => window.decisions), [])
    await allow.click()
    await wrap.waitFor({ state: 'detached' })
    assert.deepEqual(await page.evaluate(() => window.decisions), ['allowed-once'])
    // This time decide in the consultation. Only the matching official card should settle.
    await page.evaluate(() => window.startApproval())
    await handle.click()
    await page.locator('.ac-input:enabled').waitFor()
    assert.equal(await page.locator('[data-approval-key]').count(), 1)
    await page.locator('.ac-decide-actions .ac-btn-danger').click()
    await page.locator('[data-approval-key]').waitFor({ state: 'detached' })
    assert.deepEqual(await page.evaluate(() => window.decisions), ['allowed-once', 'rejected'])
    assert.deepEqual(errors, [])
    // Two windows, one profile. Queue both first impressions behind the same Web Lock.
    const other = await page.context().newPage()
    try {
      await page.evaluate(() => localStorage.removeItem('dsh-approval-consult.position-tip.v1'))
      await Promise.all([page.reload(), other.goto(base + '/desktop')])
      await page.evaluate(() => new Promise(acquired => {
        navigator.locks.request('dsh-approval-consult.position-tip.v1', () => new Promise(release => {
          window.releaseTipLock = release
          acquired()
        }))
      }))
      await Promise.all([page, other].map(async tab => {
        await tab.evaluate(() => window.startApproval())
        await tab.locator('.ac-pill').waitFor()
      }))
      assert.equal(await learned(), null)
      await page.evaluate(() => window.releaseTipLock())
      await page.waitForFunction(() => localStorage.getItem('dsh-approval-consult.position-tip.v1') === '1')
      const visible = await Promise.all([page, other].map(tab => tab.getByRole('button', { name: '知道了' }).isVisible()))
      assert.equal(visible.filter(Boolean).length, 1, 'exactly one window shows the teaching')
    } finally { await other.close() }
    console.log('desktop browser: official approval, context menu, keyboard, touch, free placement, reload, zoom, reset and decision isolation passed')
  } finally { await context.close() }
}
