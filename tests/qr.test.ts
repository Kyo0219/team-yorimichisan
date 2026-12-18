import test from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdtempSync, existsSync, readFileSync, rmSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { tmpdir } from 'node:os'

test('会場で読めないURLを拒否し、HTTPSでPNGとSVGを作る', () => {
  const cwd = mkdtempSync(join(tmpdir(), 'trip-qr-'))
  try {
    const run = (url: string) => spawnSync(process.execPath, [resolve('scripts/qr.mjs'), url], { cwd })
    for (const bad of ['http://localhost:5173', 'https://localhost', 'https://127.0.0.1', 'https://[::1]', 'https://school.local', 'https://example.com', 'xyz']) {
      assert.equal(run(bad).status, 1, bad)
    }
    assert.equal(existsSync(join(cwd, 'qr')), false)
    const output = run('https://waffle-demo.github.io/qr-test/')
    assert.equal(output.status, 0)
    assert.ok(readFileSync(join(cwd, 'qr/app.svg'), 'utf8').includes('<svg'))
    assert.equal(readFileSync(join(cwd, 'qr/app.png')).toString('ascii', 1, 4), 'PNG')
  } finally {
    rmSync(cwd, { force: true, recursive: true })
  }
})
