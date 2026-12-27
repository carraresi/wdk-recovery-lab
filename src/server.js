import { randomUUID } from 'node:crypto'
import { createServer } from 'node:http'
import { cases, createLab } from './lab.js'
import { render } from './view.js'
const lab = await createLab()
// A public run identifier binds the displayed reference to this coordinator.
const pageInfo = { ...lab.info, runId: randomUUID() }
let busy = false
const port = Number(process.env.PORT ?? 4173)
let origin
const server = createServer(async (req, res) => {
  function send (status, body, type = 'text/plain') {
    res.writeHead(status, {
      'Content-Type': type + '; charset=utf-8', 'Cache-Control': 'no-store',
      'X-Frame-Options': 'DENY', 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer'
    })
    res.end(body)
  }
  if ('http://' + req.headers.host !== origin) return send(403, 'Loopback only')
  if (req.method === 'GET' && req.url === '/') return send(200, render(pageInfo), 'text/html')
  if (req.method !== 'POST' || !cases.some(c => req.url === '/check/' + c)) return send(404, 'Unknown exercise')
  if (req.headers.origin !== origin || req.headers['x-lab'] !== 'check') return send(403, 'Local page required')
  if (req.headers['transfer-encoding'] || Number(req.headers['content-length'] ?? 0) !== 0) return send(400, 'No input accepted')
  if (req.headers['x-lab-run'] !== pageInfo.runId) return send(412, 'Session changed. Reload the lab.')
  if (busy) return send(409, 'Check in progress')
  busy = true
  try {
    const result = await lab.check(req.url.slice(7))
    send(200, JSON.stringify(result), 'application/json')
  } catch {
    send(500, 'Check failed. Recovery paused.')
  } finally { busy = false }
})
server.on('error', error => {
  console.error(error.code === 'EADDRINUSE' ? 'Port in use. Set PORT to another free local port.' : 'Local server unavailable.')
  process.exitCode = 1
})
server.listen(port, '127.0.0.1', () => {
  // PORT=0 lets tests ask the OS for an unused loopback port.
  origin = 'http://127.0.0.1:' + server.address().port
  console.log('WDK Recovery Starter  ' + origin + '   •   Ctrl+C ends the session.')
})
