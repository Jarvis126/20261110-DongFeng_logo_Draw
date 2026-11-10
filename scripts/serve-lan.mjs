#!/usr/bin/env node
// Serves the built site on every network interface so phones and computers on the same LAN can open it.
// Usage: node serve-lan.mjs [folder]   (folder defaults to the directory this file sits in)
// Env:   PORT=5391
import { createReadStream, statSync } from 'node:fs'
import { createServer } from 'node:http'
import { networkInterfaces } from 'node:os'
import { extname, join, normalize, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(process.argv[2] ?? fileURLToPath(new URL('.', import.meta.url)))
const firstPort = Number(process.env.PORT ?? 5391)

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.json': 'application/json; charset=utf-8',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
}

function fileFor(pathname) {
  let decoded
  try {
    decoded = decodeURIComponent(pathname)
  } catch {
    return null
  }
  const rel = normalize(`/${decoded}`).replace(/^[/\\]+/, '')
  let file = resolve(root, rel)
  if (file !== root && !file.startsWith(root + sep)) return null
  try {
    if (statSync(file).isDirectory()) file = join(file, 'index.html')
    return statSync(file).isFile() ? file : null
  } catch {
    return null
  }
}

if (!fileFor('/index.html')) {
  console.error(`在 ${root} 中找不到 index.html，请先运行 npm run build（或在解压后的文件夹里运行本脚本）。`)
  process.exit(1)
}

const server = createServer((req, res) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { Allow: 'GET, HEAD' }).end()
    return
  }
  const { pathname } = new URL(req.url ?? '/', 'http://localhost')
  const file = fileFor(pathname)
  if (!file) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }).end('Not found')
    return
  }
  const type = TYPES[extname(file).toLowerCase()] ?? 'application/octet-stream'
  res.writeHead(200, {
    'Content-Type': type,
    'Cache-Control': type.startsWith('text/html') ? 'no-cache' : 'public, max-age=3600',
    'X-Content-Type-Options': 'nosniff',
  })
  if (req.method === 'HEAD') res.end()
  else createReadStream(file).pipe(res)
})

function lanAddresses() {
  return Object.values(networkInterfaces())
    .flat()
    .filter((a) => a && a.family === 'IPv4' && !a.internal)
    .map((a) => a.address)
}

function listen(port, attemptsLeft) {
  server.once('error', (err) => {
    if (err.code === 'EADDRINUSE' && attemptsLeft > 0) listen(port + 1, attemptsLeft - 1)
    else {
      console.error(`启动失败：${err.message}`)
      process.exit(1)
    }
  })
  server.listen(port, '0.0.0.0', () => {
    const lan = lanAddresses()
    console.log('\nLogo 辅助线构建 已启动\n')
    console.log(`  本机      http://localhost:${port}`)
    for (const ip of lan) console.log(`  局域网    http://${ip}:${port}`)
    if (lan.length === 0) console.log('  （没有检测到局域网网卡，请确认已连接 Wi-Fi 或网线）')
    console.log('\n同一 Wi-Fi / 局域网里的电脑和手机，用「局域网」地址即可打开。')
    console.log('首次运行若弹出防火墙提示，请允许访问「专用网络」。按 Ctrl+C 停止。\n')
  })
}

listen(firstPort, 10)
