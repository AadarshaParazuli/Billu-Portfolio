import { createServer } from 'node:http'
import { readFile, watch } from 'node:fs'
import { resolve, sep, extname } from 'node:path'
import { execFileSync } from 'node:child_process'

const root = resolve('dist')
const port = Number(process.env.PORT || 4173)
if (process.argv.includes('--watch')) {
  const build = () => execFileSync(process.execPath, ['scripts/build.mjs'], { stdio: 'inherit' })
  build()
  let timer
  for (const dir of ['src', 'assets', 'scripts', 'games', 'articles'])
    watch(dir, { recursive: true }, () => {
      clearTimeout(timer)
      timer = setTimeout(() => {
        try {
          build()
        } catch {
          console.error('Rebuild failed. Check your changes.')
        }
      }, 150)
    })
}
const types = {
  '.html': 'text/html; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.jpg': 'image/jpeg',
  '.gif': 'image/gif',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.ogg': 'audio/ogg',
  '.webm': 'video/webm',
  '.mp4': 'video/mp4',
  '.json': 'application/json',
  '.glb': 'model/gltf-binary',
  '.woff': 'font/woff',
  '.wasm': 'application/wasm',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.jpeg': 'image/jpeg',
  '.woff2': 'font/woff2',
}
createServer((req, res) => {
  let path
  try {
    path = decodeURIComponent(new URL(req.url, 'http://localhost').pathname)
  } catch {
    return res.writeHead(400).end()
  }
  if (/^\/blog(?:\/[a-z0-9-]+)?$/.test(path))
    return res.writeHead(302, { Location: path + '/' }).end()
  if (path === '/bookshelf') return res.writeHead(302, { Location: '/bookshelf/' }).end()
  if (path === '/rss') return res.writeHead(302, { Location: '/rss/' }).end()
  if (path === '/games') return res.writeHead(302, { Location: '/games/' }).end()
  if (path.endsWith('/')) path += 'index.html'
  const file = resolve(root, '.' + path)
  if (!file.startsWith(root + sep) || !types[extname(file)]) return res.writeHead(404).end()
  readFile(file, (error, data) => {
    if (error) return res.writeHead(404).end()
    res.writeHead(200, { 'Content-Type': types[extname(file)], 'Cache-Control': 'no-cache' })
    res.end(data)
  })
}).listen(port, '127.0.0.1', () => console.log('Preview at http://127.0.0.1:' + port))
