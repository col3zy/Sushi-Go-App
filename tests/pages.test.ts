import assert from 'node:assert/strict'
import test from 'node:test'
import { publicOrigin, verifyBuildFiles } from '../build/pages.ts'

test('public build pins a dedicated HTTPS origin; local builds need no hostname', () => {
  assert.equal(publicOrigin(undefined), '')
  assert.equal(publicOrigin('sushi.example.com'), 'https://sushi.example.com')
  for (const host of ['', 'example.com:443', 'https://example.com', 'example.com/foo',
    'user.github.io', 'github.io', 'example.com\n', '127.0.0.1']) {
    assert.throws(() => publicOrigin(host))
  }
})

test('deployment accepts only known static files and the actual generated bundle', () => {
  const bundle = ['index.html', 'assets/index-xyz.js', 'assets/index-abc.css']
  const files = [...bundle, 'cards.svg', 'icon.svg', 'icon-192.png', 'icon-512.png', 'manifest.webmanifest']
  assert.doesNotThrow(() => verifyBuildFiles(files, bundle))
  for (const extra of ['sushi-go-backup.json', 'assets/index-fake.js', 'sw.js', '.env']) {
    assert.throws(() => verifyBuildFiles([...files, extra], bundle), /unexpected files/)
  }
  assert.throws(() => verifyBuildFiles(files.slice(1), bundle), /missing/)
})
