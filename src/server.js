import { createServer } from 'node:http'
import { cases, createLab } from './lab.js'
import { render } from './view.js'
const lab = await createLab()
let busy = false
const port = Number(process.env.PORT ?? 4173)
const origin = 'http://127.0.0.1:' + port
const server = createServer(async (req, res) => {
  function send (status, body, type = 'text/plain') {
    res.writeHead(status, {
      'Content-Type': type + '; charset=utf-8', 'Cache-Control': 'no-store',
      'X-Frame-Options': 'DENY', 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer'
    })
    res.end(body)
  }
  if ('http://' + req.headers.host !== origin) return send(403, 'Loopback only')
  if (req.method === 'GET' && req.url === '/') return send(200, render(lab.info), 'text/html')
  if (req.method !== 'POST' || !cases.some(c => req.url === '/check/' + c)) return send(404, 'Unknown exercise')
  if (req.headers.origin !== origin || req.headers['x-lab'] !== 'check') return send(403, 'Local page required')
  if (req.headers['transfer-encoding'] || Number(req.headers['content-length'] ?? 0) !== 0) return send(400, 'No input accepted')
  if (busy) return send(409, 'Check in progress')
  busy = true
  try {
    const result = await lab.check(req.url.slice(7))
    send(200, JSON.stringify(result), 'application/json')
  } catch {
    send(500, 'Check failed. Agent paused.')
  } finally { busy = false }
})
server.on('error', error => {
  console.error(error.code === 'EADDRINUSE' ? 'Port in use. Set PORT to another free local port.' : 'Local server unavailable.')
  process.exitCode = 1
})
server.listen(port, '127.0.0.1', () => console.log('Recovery Lab  ' + origin + '   •   Ctrl+C ends the session.'))
