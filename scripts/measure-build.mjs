import { readFile, stat, writeFile, mkdir } from 'node:fs/promises'
import { gzipSync } from 'node:zlib'
const manifest = JSON.parse(await readFile('dist/.vite/manifest.json', 'utf8'))
const initial = new Set()
function visit(key) {
  const item = manifest[key]
  if (!item || initial.has(item.file)) return
  initial.add(item.file)
  for (const dependency of item.imports || []) visit(dependency)
}
for (const [key, item] of Object.entries(manifest)) if (item.isEntry) visit(key)
const files = [...new Set(Object.values(manifest).map((item) => item.file))].filter((file) => file.endsWith('.js'))
const chunks = await Promise.all(files.map(async (file) => ({ file, bytes: (await stat('dist/' + file)).size, gzipBytes: gzipSync(await readFile('dist/' + file)).length, initial: initial.has(file) })))
const result = { definition: 'Uncompressed/minified and gzip bytes of entry JS plus static imports in the Vite manifest. Excludes lazy imports, CSS, fonts and geography JSON; not latency measurements.', initialBytes: chunks.filter((item) => item.initial).reduce((sum, item) => sum + item.bytes, 0), initialGzipBytes: chunks.filter((item) => item.initial).reduce((sum, item) => sum + item.gzipBytes, 0), chunks: chunks.sort((a, b) => b.bytes - a.bytes) }
await mkdir('test-results/phase3', { recursive: true })
await writeFile('test-results/phase3/build-metrics.json', JSON.stringify(result, null, 2))
console.log(JSON.stringify(result, null, 2))
