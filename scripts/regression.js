import { createLab } from '../src/lab.js'
const arg = process.argv[2] ?? '--index=0'
if (!['--index=0','--index=1'].includes(arg)) throw new RangeError('Use --index=0 or --index=1')
const lab = await createLab()
const result = await lab.check(arg.endsWith('1') ? 'index' : 'original')
console.log('Expected path', lab.info.reference.path, ' Received', result.actual?.path)
console.log(result.reason, result.task)
if (result.reason !== 'VERIFIED') process.exitCode = 1
