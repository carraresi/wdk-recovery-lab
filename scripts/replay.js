import { mkdir, writeFile } from 'node:fs/promises'
import { cases, createLab } from '../src/lab.js'
import { render } from '../src/view.js'
const lab = await createLab()
const results = {}
for (const scenario of cases) results[scenario] = await lab.check(scenario)
const recorded = { captured: new Date().toISOString(), results }
await mkdir('dist', { recursive: true })
await writeFile('dist/WDK-Recovery-Lab.html', render(lab.info, recorded))
console.log('Recorded four local outcomes in dist/WDK-Recovery-Lab.html')
