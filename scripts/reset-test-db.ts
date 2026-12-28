import { execFileSync } from 'node:child_process'

import { testDbUri } from '../tests/helpers/testDbUri'

// The name comes from the same place the tests read it, so a second checkout never resets another one's database
const name = new URL(testDbUri()).pathname.slice(1)
if (!name.endsWith('_test')) throw new Error(`Refusing to reset "${name}": test databases end in _test`)

execFileSync('dropdb', ['--if-exists', name], { stdio: 'inherit' })
execFileSync('createdb', [name], { stdio: 'inherit' })
console.log(`Reset ${name}`)
