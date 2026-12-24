import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import process from 'node:process'
import { fileURLToPath } from 'node:url'

const ROOT = fileURLToPath(new URL('../public', import.meta.url))
const MIME = {
  '.html': 'text/html',
  '.js': 'application/javascript',
  '.css': 'text/css',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.json': 'application/json',
  '.woff2': 'font/woff2',
  '.map': 'application/json'
}

const isInsideRoot = (filePath) => {
  const relative = path.relative(ROOT, filePath)
  return !relative.startsWith('..') && !path.isAbsolute(relative)
}

const resolvePublicFile = (rawUrl) => {
  let urlPath
  try {
    urlPath = decodeURIComponent(rawUrl.split('?')[0])
  } catch (e) {
    return null
  }
  if (urlPath.includes('\0')) {
    return null
  }
  const relativePath =
    urlPath === '/' ? 'index.html' : urlPath.replace(/^\/+/, '')
  const filePath = path.resolve(ROOT, relativePath)
  return isInsideRoot(filePath) ? filePath : null
}

http
  .createServer((req, res) => {
    let filePath = resolvePublicFile(req.url)

    if (!filePath) {
      res.writeHead(403)
      res.end()
      return
    }

    // Resolve directories and ensure the final path stays inside ROOT
    if (fs.existsSync(filePath)) {
      const stats = fs.statSync(filePath)
      if (stats.isDirectory()) {
        filePath = path.join(filePath, 'index.html')
      }
    }
    if (!isInsideRoot(filePath)) {
      res.writeHead(403)
      res.end()
      return
    }

    const ext = path.extname(filePath)
    const contentType = MIME[ext] || 'application/octet-stream'

    fs.readFile(filePath, (err, data) => {
      if (err) {
        res.writeHead(404)
        res.end('Not found')
        return
      }
      res.writeHead(200, { 'Content-Type': contentType })
      res.end(data)
    })
  })
  .listen(process.env.PORT || 3000)
