import { createHash } from 'node:crypto'
import { readFile, readdir, writeFile } from 'node:fs/promises'
import { join, relative, sep } from 'node:path'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import type { Plugin } from 'vite'

function offline(): Plugin {
  return {
    name: 'sushi-go-offline',
    apply: 'build',
    async writeBundle({ dir }) {
      if (!dir) throw new Error('Offline build requires an output directory')
      const source = await readFile(new URL('./src/offline-worker.js', import.meta.url), 'utf8')
      const files = (await readdir(dir, { recursive: true, withFileTypes: true }))
        .filter(entry => entry.isFile())
        .map(entry => relative(dir, join(entry.parentPath, entry.name)).split(sep).join('/'))
        .filter(file => file !== 'sw.js')
        .sort()
      const revision = createHash('sha256').update(source)
      for (const file of files) revision.update(file).update(await readFile(join(dir, file)))
      await writeFile(join(dir, 'sw.js'), source
        .replace('__BUILD_REVISION__', JSON.stringify(revision.digest('hex').slice(0, 20)))
        .replace('__PRECACHE_FILES__', JSON.stringify(files)))
    },
  }
}

export default defineConfig({
  base: './',
  build: { target: 'safari16.4' },
  plugins: [react(), offline()],
})
