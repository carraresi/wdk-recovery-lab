// Reproduce the new-developer path without modifying an existing node_modules.
import { cpSync, mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { spawnSync } from 'node:child_process'

const project = fileURLToPath(new URL('../', import.meta.url))
const clean = mkdtempSync(join(tmpdir(), 'wdk-lab-'))
const begin = performance.now()
const npm = process.env.npm_execpath
if (!npm) throw new Error('Start with npm run repeat')
try {
  for (const name of ['package.json', 'package-lock.json', 'src', 'public', 'tests', 'scripts', 'docs/probes']) {
    cpSync(join(project,name), join(clean,name), {recursive:true})
  }
  const steps = [
    ['ci', '--ignore-scripts', '--no-fund', '--no-audit', '--cache', '.cache'],
    ['run', 'demo'], ['run', 'check:recovery'], ['test'], ['run', 'probe'],
    ['run', 'regression', '--', '--index=1'], ['run', 'regression', '--', '--index=0']
  ]
  console.log('Fresh directory and private empty npm cache. Node',process.version)
  for (const args of steps) {
    const start = performance.now()
    const r = spawnSync(process.execPath, [npm,...args], { cwd:clean, encoding:'utf8', timeout:110000 })
    const expected = args.includes('--index=1') ? 1 : 0
    const summary = r.stdout.split('\n').filter(s=>/^(PASS |FAIL |PATH_CHANGED|VERIFIED|(ℹ|#) (tests|pass|fail)|added )/.test(s))
    console.log(JSON.stringify({ command:'npm ' + args.join(' '), seconds:+((performance.now()-start)/1000).toFixed(3), exit:r.status, expected, summary }))
    if (r.status !== expected || (expected === 1 && !r.stdout.includes('PATH_CHANGED Paused'))) {
      console.error('Unexpected result. Reproduce this step from the project for details.')
      process.exitCode = 1
      break
    }
  }
} finally {
  rmSync(clean, {recursive:true,force:true})
  console.log('Total including cleanup', ((performance.now() - begin)/1000).toFixed(3),'s')
}
