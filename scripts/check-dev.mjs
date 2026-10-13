import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { fileURLToPath } from 'node:url'
import { setTimeout as delay } from 'node:timers/promises'

const root = fileURLToPath(new URL('..', import.meta.url))
const child = spawn(
  process.execPath,
  [
    fileURLToPath(new URL('../node_modules/vite/bin/vite.js', import.meta.url)),
    '--config',
    'config/vite.config.ts',
    '--configLoader',
    'native',
    '--host',
    '127.0.0.1',
    '--port',
    '5179',
    '--strictPort',
  ],
  { cwd: root, windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] },
)
let output = ''
let startupError
child.on('error', (error) => {
  startupError = error
})
for (const stream of [child.stdout, child.stderr]) {
  stream.on('data', (chunk) => {
    output = (output + chunk.toString()).slice(-4000)
  })
}
try {
  let ready = false
  for (let attempt = 0; attempt < 75; attempt++) {
    if (startupError) throw startupError
    if (child.exitCode !== null) throw new Error(`Vite exited: ${output}`)
    try {
      const response = await fetch('http://127.0.0.1:5179/', {
        signal: AbortSignal.timeout(1000),
      })
      ready = response.ok
      await response.text()
    } catch {
      /* Wait for this test-owned server to start. */
    }
    if (ready) break
    await delay(200)
  }
  assert.ok(ready, `Vite did not start: ${output}`)
  for (const path of ['/', '/src/main.tsx', '/src/App.tsx']) {
    const response = await fetch(`http://127.0.0.1:5179${path}`, {
      signal: AbortSignal.timeout(15000),
    })
    assert.equal(response.status, 200, `Dev route failed: ${path}`)
    const content = await response.text()
    if (path === '/') assert.ok(content.includes('id="root"'))
    else assert.ok(content.includes('import'), `Module missing: ${path}`)
  }
  console.log('Frontend development routes verified')
} finally {
  if (child.exitCode === null && !startupError) {
    const exited = once(child, 'exit')
    child.kill('SIGTERM')
    await exited
  }
}
