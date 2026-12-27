const $ = id => document.getElementById(id)
const { info, recorded } = session
const specs = {
  other: ['Another wallet', 'Valid copy, different address', 'A second backup opens.', 'A user has two backups. Both open. Which check will tell you whether this is the account they used before?', 'M3 7h13v13H3z M7 4h13v12h-1 M7 13h5 M9.5 10.5v5'],
  index: ['Changed index', 'Same backup, new app setting', 'The app changed one setting.', 'A new version starts at account 1 instead of 0. Try the original backup and compare the paths.', 'M4 5h16M4 12h16M4 19h16M8 3v4m8 3v4m-6 3v4'],
  damaged: ['Damaged copy', 'One changed byte', 'One byte changed.', 'The copy looks intact. See whether the app catches the change before it tries to open a wallet.', 'M13 2H5v20h14V8l-6-6v6h6M11 10l-2 4h5l-2 4'],
  original: ['Original backup', 'Same wallet, same settings', 'The original backup returns.', 'Reopen the saved copy with the original settings. Which settings and address must match?', 'M20 11v9H4V5h14v3M4 8h16v3M20 12h-6v4h6zM16 14h.1']
}
const outcomes = {
  OTHER_WALLET: ['It opened the wrong wallet.', 'The path matches, but the address differs. Tell the user, “This backup opens a different account. Try your original backup.”'],
  PATH_CHANGED: ['Right copy, wrong account.', 'The app selected index 1 instead of 0. Tell the user, “Your backup opened. Choose the account you used before and try again.”'],
  AUTH_FAILED: ['The backup failed its first check.', 'The check failed before the wallet process started. Tell the user, “We couldn’t open this backup. If you have another copy, try that one.”'],
  VERIFIED: ['The reference matches.', 'The network, path and full address match the exercise reference. A match depends on an authentic, intact reference; it does not prove ownership or production readiness.']
}
const names = Object.keys(specs)
const done = new Set()
let active = names[0], busy = false, result = null, expired = false
const icon = path => '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + path + '"/></svg>'
const tick = 'M5 12l4 4L19 6'
const ring = 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0'
function engraving () {
  const art = $('engraving')
  for (let i = 0; i < 45; i++) {
    const item = document.createElementNS('http://www.w3.org/2000/svg', 'path')
    let curve = ''
    for (let j = 0; j <= 220; j++) {
      const a = j * Math.PI / 110
      const r = 24 + 2.55 * i + (5 + i * .36) * Math.sin(3*a - i*.093) + 6 * Math.cos(5*a + i*.04)
      const x = 476 + r * 1.12 * Math.cos(a)
      const y = 74 + r * .83 * Math.sin(a)
      curve += (j ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1)
    }
    item.setAttribute('d', curve + 'Z')
    item.setAttribute('opacity', String(.95 - i / 66))
    art.append(item)
  }
}
engraving()
$('mode').textContent = recorded ? 'Recorded run' : 'Live local run'
$('context').textContent = recorded
  ? 'This page replays a local WDK run captured on ' + recorded.captured.slice(0,10) + '. The checks and times are recorded. Run npm start in the project to try new wallets.'
  : 'Every click runs a local check. Stop the server with Ctrl+C to discard the session.'
$('versions').textContent = 'WDK Core ' + info.core + '   /   BTC ' + info.btc
$('saved').textContent = info.reference.address.slice(0,10) + '…' + info.reference.address.slice(-7)
$('savedpath').textContent = info.reference.path
$('help').onclick = () => $('guide').showModal()
$('reset').onclick = () => { done.clear(); select(names[0]) }
for (const name of names) {
  const choice = document.createElement('button')
  const [label, hint, , , path] = specs[name]
  choice.className = 'choice'
  choice.type = 'button'
  choice.id = name
  choice.innerHTML = '<span class="icon">' + icon(path) + '</span><span><b>' + label + '</b><small>' + hint + '</small></span><span class="mark"></span>'
  choice.onclick = () => select(name)
  $('choices').appendChild(choice)
}
function select (name) {
  active = name
  result = null
  $('details').open = false
  show()
}
function addReceipt (title, receipt) {
  const head = document.createElement('b')
  head.textContent = title
  const code = document.createElement('code')
  code.textContent = receipt ? receipt.network + ' · ' + receipt.path + '\n' + receipt.address : 'No account derived'
  $('receipts').append(head, code)
}
function actionLabel () {
  if (expired) return 'Reload session'
  if (busy) return 'Checking…'
  if (result && result.reason !== 'ERROR') return done.size === names.length ? 'Start over' : 'Next test'
  return recorded ? 'Reveal recorded result' : 'Check recovery'
}
function show () {
  const reason = result?.reason
  const passed = reason === 'VERIFIED'
  const blocked = reason === 'ERROR'
  const matched = result?.actual && result.actual.network === info.reference.network
  const summary = expired
    ? ['Session changed. Reload the session.', 'The server restarted. The new session uses different test accounts. Reload to see its saved reference.']
    : blocked ? ['Check interrupted.', 'Recovery paused. Restart the local app and try again.'] : outcomes[reason] || specs[active].slice(2,4)
  $('which').textContent = 'Test 0' + (names.indexOf(active)+1) + ' / 04'
  $('decision').textContent = summary[0]
  $('description').textContent = summary[1]
  $('status').textContent = passed ? 'Reference matched' : result ? 'Recovery paused' : 'Ready'
  $('status').className = passed ? 'ok' : ''
  $('count').textContent = done.size + ' of 4 checked'
  $('reset').disabled = busy || expired
  names.forEach((name, i) => {
    const el = $(name)
    el.setAttribute('aria-pressed', String(active === name))
    el.disabled = busy || expired
    const mark = el.querySelector('.mark')
    mark.classList.toggle('checked', done.has(name))
    mark.innerHTML = done.has(name) ? icon(tick) : ''
    $('segments').children[i].classList.toggle('done',done.has(name))
  })
  const labels = ['Backup authenticity', 'Network', 'Account path', 'Full address']
  const valid = [reason !== 'AUTH_FAILED', matched, result?.actual?.path === info.reference.path, result?.actual?.address === info.reference.address]
  $('checks').replaceChildren()
  labels.forEach((label,i) => {
    const row = document.createElement('li')
    const skipped = blocked || (i > 0 && !result?.actual)
    const state = !result || skipped ? '' : valid[i] ? 'yes' : 'no'
    const value = !result ? 'Pending' : skipped ? 'Skipped' : state === 'yes' ? i === 0 ? 'Opened' : 'Match' : i === 0 ? 'Failed' : 'Different'
    row.className = state
    row.innerHTML = icon(ring + (state === 'yes' ? 'M8 12l3 3 5-6' : state === 'no' ? 'M9 9l6 6m0-6-6 6' : '')) + '<span>' + label + '</span><span>' + value + '</span>'
    $('checks').appendChild(row)
  })
  $('receipts').replaceChildren()
  addReceipt('Saved reference', info.reference)
  if (result) addReceipt('Recovered account', result.actual)
  $('details').querySelector('summary').textContent = result ? 'Compare wallet details' : 'Inspect saved reference'
  $('statement').hidden = !passed || !result?.statement
  $('statement').textContent = result?.statement ? 'Reference match · ' + result.statement.network + ' · …' + result.statement.ending : ''
  $('run').disabled = busy
  $('run').querySelector('span').textContent = actionLabel()
  const timing = result && !blocked ? (result.ms || '<1') + ' ms · ' : ''
  $('footnote').textContent = timing + (recorded ? 'Recorded locally with WDK · Offline replay' : 'Local WDK · No funds or chain requests')
}
$('run').onclick = async () => {
  if (busy) return
  if (expired) return location.reload()
  if (result && result.reason !== 'ERROR') {
    if (done.size === 4) { done.clear(); select(names[0]) } else select(names.find(name => !done.has(name)))
  } else {
    busy = true
    show()
    try {
      if (recorded) result = recorded.results[active]
      else {
        const response = await fetch('/check/' + active, {
          method: 'POST', headers: { 'X-Lab': 'check', 'X-Lab-Run': info.runId }
        })
        if (response.status === 412) {
          expired = true
          done.clear()
        }
        if (!response.ok) throw new Error('Unavailable')
        result = await response.json()
      }
      if (!Object.hasOwn(outcomes, result?.reason) || result.scenario !== active) throw new Error('Unexpected result')
      // Never show success against a reference different from the one on screen.
      if (result.reason === 'VERIFIED') {
        const { actual, statement } = result
        const { network, path, address } = info.reference
        if (!statement || actual?.network !== network || actual.path !== path || actual.address !== address) {
          throw new Error('Inconsistent account result')
        }
      }
      done.add(active)
    } catch { result = {reason:'ERROR'} }
    busy = false
    show()
  }
  if (matchMedia('(max-width:735px)').matches) {
    const target = result ? $('panel') : $('choices')
    target.scrollIntoView({ block: 'start' })
  }
}
select(active)
