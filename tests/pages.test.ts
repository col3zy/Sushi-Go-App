import assert from 'node:assert/strict'
import test from 'node:test'
import { publicUrl, verifyBuildFiles } from '../build/pages.ts'

test('public build pins the HTTPS project URL or a dedicated hostname; local builds need neither', () => {
  assert.equal(publicUrl(undefined), '')
  assert.equal(publicUrl('col3zy.github.io'), 'https://col3zy.github.io/Sushi-Go-App/')
  assert.equal(publicUrl('sushi.example.com'), 'https://sushi.example.com')
  for (const host of ['', 'example.com:443', 'https://example.com', 'example.com/foo',
    'user.github.io', 'github.io', 'col3zy.github.io/Other-App', 'example.com\n', '127.0.0.1']) {
    assert.throws(() => publicUrl(host))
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
