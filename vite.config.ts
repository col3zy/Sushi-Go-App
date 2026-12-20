import { createHash } from 'node:crypto'
import { lstat, readFile, readdir, writeFile } from 'node:fs/promises'
import { join, relative, sep } from 'node:path'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import type { Plugin } from 'vite'
import { publicOrigin, verifyBuildFiles } from './build/pages.ts'

function offline(): Plugin {
  return {
    name: 'sushi-go-offline',
    apply: 'build',
    async writeBundle({ dir }, bundle) {
      if (!dir) throw new Error('Offline build requires an output directory')
      const source = await readFile(new URL('./src/offline-worker.js', import.meta.url), 'utf8')
      const entries = await readdir(dir, { recursive: true, withFileTypes: true })
      if (entries.some(entry => !entry.isDirectory() && !entry.isFile())) {
        throw new Error('Build output must not contain links or special files.')
      }
      const files = entries
        .filter(entry => entry.isFile())
        .map(entry => relative(dir, join(entry.parentPath, entry.name)).split(sep).join('/'))
        .sort()
      verifyBuildFiles(files, Object.keys(bundle))
      const revision = createHash('sha256').update(source)
      for (const file of files) {
        const path = join(dir, file)
        const info = await lstat(path)
        if (!info.isFile() || info.nlink !== 1) throw new Error('Build output must not contain links or special files.')
        revision.update(file).update(await readFile(path))
      }
      await writeFile(join(dir, 'sw.js'), source
        .replace('__BUILD_REVISION__', JSON.stringify(revision.digest('hex').slice(0, 20)))
        .replace('__PRECACHE_FILES__', JSON.stringify(files)))
    },
  }
}

export default defineConfig({
  base: './',
  define: { __PUBLIC_ORIGIN__: JSON.stringify(publicOrigin(process.env.PAGES_HOSTNAME)) },
  build: { target: 'safari16.4' },
  plugins: [react(), offline()],
})
