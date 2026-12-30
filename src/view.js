import { readFileSync } from 'node:fs'
import { randomBytes } from 'node:crypto'
const read = name => readFileSync(new URL('../public/' + name, import.meta.url))
const template = read('index.html').toString()
const styles = read('style.css').toString().replace(/URL\((\w+)\)/g, (_, name) =>
  'url(data:font/ttf;base64,' + read('fonts/' + name + '.ttf').toString('base64') + ')')
const script = read('app.js').toString()
const licenses = read('../LICENSE').toString() + ['dm-sans', 'dm-mono', 'lora'].map(name => read('fonts/' + name + '-OFL.txt').toString()).join('\n')

export function render (info, recorded = null) {
  const nonce = randomBytes(18).toString('base64')
  const data = JSON.stringify({ info, recorded }).replaceAll('<', '\\u003c')
  return template.replaceAll('NONCE', nonce).replace('CONNECT', recorded ? "'none'" : "'self'")
    .replace('/*CSS*/', () => styles).replace('/*APP*/', () => 'const session = ' + data + '\n' + script)
    .replace('LICENSES', () => licenses)
}
