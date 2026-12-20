const staticFiles = [
  'cards.svg',
  'icon.svg',
  'icon-192.png',
  'icon-512.png',
  'manifest.webmanifest',
]

export function publicUrl(hostname: string | undefined): string {
  if (hostname === undefined) return ''
  if (hostname === 'col3zy.github.io') return `https://${hostname}/Sushi-Go-App/`
  const label = '[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?'
  if (hostname.length > 253 || !new RegExp(`^(?:${label}\\.)+[a-z]{2,63}$`).test(hostname) ||
      hostname === 'github.io' || hostname.endsWith('.github.io')) {
    throw new Error('Public deployment requires a dedicated custom hostname or col3zy.github.io.')
  }
  return `https://${hostname}`
}

export function verifyBuildFiles(files: string[], bundleFiles: string[]) {
  const expected = new Set([...staticFiles, ...bundleFiles])
  const unexpected = files.some(file => !expected.delete(file))
  if (unexpected || expected.size) {
    throw new Error('Build contains missing or unexpected files. Keep backups and other private files out of public/.')
  }
}
