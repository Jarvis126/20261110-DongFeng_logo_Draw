import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { Maximize2, Minus, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { BoardSvg } from '@/drawing/BoardSvg'
import { ConstructionSvg } from '@/drawing/ConstructionSvg'
import { LogoSvg } from '@/drawing/LogoSvg'
import { BOARD_SIZE, CONSTRUCTION_VIEWBOX, logoViewBox, type LogoBackground, type ViewBox } from '@/drawing/viewbox'
import type { DrawingOptions } from '@/drawing/options'
import type { ThemeName } from '@/drawing/theme'
import { usePanZoom } from '@/hooks/usePanZoom'
import { cn } from '@/lib/utils'

export type ViewMode = 'construction' | 'board' | 'logo'

const LOGO_VIEWBOX = logoViewBox(4)
const BOARD_VIEWBOX: ViewBox = { x: 0, y: 0, w: BOARD_SIZE.width, h: BOARD_SIZE.height }
const BASES: Record<ViewMode, ViewBox> = {
  construction: CONSTRUCTION_VIEWBOX,
  board: BOARD_VIEWBOX,
  logo: LOGO_VIEWBOX,
}

function useFitBox(aspect: number) {
  const ref = useRef<HTMLDivElement>(null)
  const [box, setBox] = useState({ w: 0, h: 0 })
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const measure = () => {
      const style = getComputedStyle(el)
      const w = el.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight)
      const h = el.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom)
      if (w <= 0 || h <= 0) return
      const width = Math.min(w, h * aspect)
      setBox({ w: Math.floor(width), h: Math.floor(width / aspect) })
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [aspect])
  return { ref, box }
}

interface StageProps {
  view: ViewMode
  options: DrawingOptions
  boardTheme: ThemeName
  logoBackground: LogoBackground
  toolbar: ReactNode
  caption: { eyebrow: string; title: string; body?: string }
}

export function Stage({ view, options, boardTheme, logoBackground, toolbar, caption }: StageProps) {
  const base = BASES[view]
  const zoomable = view !== 'board'
  const aspect = base.w / base.h
  const { ref: areaRef, box } = useFitBox(aspect)
  const { hostRef, view: vb, zoom, zoomBy, reset, handlers } = usePanZoom(base, zoomable)

  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden rounded-2xl border bg-card shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b px-3 py-2">
        <div className="min-w-0">{toolbar}</div>
        {zoomable && (
          <div className="flex items-center gap-0.5" role="group" aria-label="缩放">
            <Button variant="ghost" size="icon-sm" aria-label="缩小" onClick={() => zoomBy(1 / 1.4)} disabled={zoom <= 1.001}>
              <Minus />
            </Button>
            <button
              type="button"
              onClick={reset}
              className="h-7 min-w-12 rounded-md px-1.5 text-xs tabular-nums text-muted-foreground hover:bg-muted"
              title="重置视图"
            >
              {Math.round(zoom * 100)}%
            </button>
            <Button variant="ghost" size="icon-sm" aria-label="放大" onClick={() => zoomBy(1.4)} disabled={zoom >= 13.9}>
              <Plus />
            </Button>
            <Button variant="ghost" size="icon-sm" aria-label="重置视图" onClick={reset} disabled={zoom <= 1.001}>
              <Maximize2 />
            </Button>
          </div>
        )}
      </div>

      <div
        ref={areaRef}
        className={cn(
          'relative flex items-center justify-center bg-muted/40 p-3 sm:p-5 lg:aspect-auto lg:min-h-0 lg:flex-1',
          view === 'board' ? 'aspect-[16/10]' : 'aspect-square',
        )}
      >
        <div
          ref={hostRef}
          {...(zoomable ? handlers : {})}
          style={{ width: box.w, height: box.h }}
          className={cn(
            'overflow-hidden rounded-xl shadow-sm ring-1 ring-black/5',
            zoomable && 'cursor-grab touch-none select-none active:cursor-grabbing',
            view === 'logo' && logoBackground === 'transparent' && 'bg-checker',
          )}
        >
          {box.w > 0 && view === 'construction' && (
            <ConstructionSvg
              options={options}
              viewBox={vb}
              width="100%"
              height="100%"
              assetBase={import.meta.env.BASE_URL}
              role="img"
              aria-label="标志辅助线构建图"
            />
          )}
          {box.w > 0 && view === 'board' && (
            <BoardSvg theme={boardTheme} width="100%" height="100%" role="img" aria-label="标志辅助线展示板" />
          )}
          {box.w > 0 && view === 'logo' && (
            <LogoSvg background={logoBackground} viewBox={vb} width="100%" height="100%" role="img" aria-label="重建后的标志" />
          )}
        </div>
        {zoomable && (
          <p className="pointer-events-none absolute bottom-1.5 left-1/2 hidden -translate-x-1/2 text-[11px] text-muted-foreground lg:block">
            滚轮缩放 · 拖拽平移 · 双击复位
          </p>
        )}
      </div>

      <div className="border-t px-4 py-3">
        <p className="text-[11px] font-medium tracking-wide text-brand uppercase">{caption.eyebrow}</p>
        <p className="text-sm font-semibold">{caption.title}</p>
        {caption.body && <p className="mt-0.5 text-xs leading-5 text-muted-foreground">{caption.body}</p>}
      </div>
    </div>
  )
}
