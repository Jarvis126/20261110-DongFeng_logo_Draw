import type { ReactElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'

export function toSvgMarkup(node: ReactElement) {
  return `<?xml version="1.0" encoding="UTF-8"?>\n${renderToStaticMarkup(node)}`
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 2000)
}

export function downloadSvg(markup: string, filename: string) {
  downloadBlob(new Blob([markup], { type: 'image/svg+xml;charset=utf-8' }), filename)
}

async function svgToPngBlob(markup: string, width: number, height: number): Promise<Blob> {
  const url = URL.createObjectURL(new Blob([markup], { type: 'image/svg+xml;charset=utf-8' }))
  try {
    const img = new Image()
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve()
      img.onerror = () => reject(new Error('浏览器无法渲染该 SVG'))
      img.src = url
    })
    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const ctx = canvas.getContext('2d')
    if (!ctx) throw new Error('当前浏览器不支持 Canvas 导出')
    ctx.drawImage(img, 0, 0, width, height)
    return await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('PNG 编码失败'))), 'image/png'),
    )
  } finally {
    URL.revokeObjectURL(url)
  }
}

export async function downloadPng(markup: string, filename: string, width: number, height: number) {
  downloadBlob(await svgToPngBlob(markup, width, height), filename)
}
