import assert from 'node:assert/strict'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'

const server = await createServer({
  configFile: fileURLToPath(
    new URL('../config/vite.config.ts', import.meta.url),
  ),
  configLoader: 'native',
  server: { host: '127.0.0.1', port: 5179, strictPort: true },
})
try {
  await server.listen()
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
  await server.close()
}
