import { LOGO_BOUNDS } from '../geometry/construction'

export interface ViewBox {
  x: number
  y: number
  w: number
  h: number
}

export const CONSTRUCTION_VIEWBOX: ViewBox = { x: -52, y: -52, w: 104, h: 104 }

export const BOARD_SIZE = { width: 1600, height: 1000 }

/** 3 × 2 contact sheet of the six construction steps. */
export const STEPS_SHEET = (() => {
  const cell = 600
  const gap = 24
  const label = 86
  const cols = 3
  const rows = 2
  return {
    cell,
    gap,
    label,
    cols,
    width: cols * cell + (cols + 1) * gap,
    height: rows * (cell + label) + (rows + 1) * gap,
  }
})()

export const viewBoxAttr = (v: ViewBox) => `${v.x} ${v.y} ${v.w} ${v.h}`

/** React ids such as `_R_2e_` trip up some SVG renderers (resvg) inside url(#…) references. */
export const safeId = (raw: string) => `c${raw.replace(/[^a-zA-Z0-9]/g, '')}`

export function logoViewBox(padding = 4): ViewBox {
  const b = LOGO_BOUNDS
  const size = Math.max(b.width, b.height) + padding * 2
  const cx = b.minX + b.width / 2
  const cy = b.minY + b.height / 2
  return { x: cx - size / 2, y: cy - size / 2, w: size, h: size }
}

export type LogoBackground = 'light' | 'dark' | 'transparent'

export const LOGO_BACKGROUNDS: Record<LogoBackground, string | null> = {
  light: '#FFFFFF',
  dark: '#141416',
  transparent: null,
}
