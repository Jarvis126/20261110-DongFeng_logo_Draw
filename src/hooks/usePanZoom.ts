import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
import type { ViewBox } from '@/drawing/viewbox'

const MAX_ZOOM = 14

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v))

/** Pan / zoom by rewriting the SVG viewBox. The host element must share the viewBox aspect ratio. */
export function usePanZoom(base: ViewBox, enabled = true) {
  const hostRef = useRef<HTMLDivElement>(null)
  const [view, setView] = useState(base)
  const [prevBase, setPrevBase] = useState(base)
  const pointers = useRef(new Map<number, { x: number; y: number }>())
  const gesture = useRef<{ view: ViewBox; x: number; y: number; dist: number } | null>(null)

  if (prevBase !== base) {
    setPrevBase(base)
    setView(base)
  }

  const constrain = useCallback(
    (v: ViewBox): ViewBox => {
      const w = clamp(v.w, base.w / MAX_ZOOM, base.w)
      const h = (w * base.h) / base.w
      const cx = clamp(v.x + v.w / 2, base.x, base.x + base.w)
      const cy = clamp(v.y + v.h / 2, base.y, base.y + base.h)
      return { x: cx - w / 2, y: cy - h / 2, w, h }
    },
    [base],
  )

  const toDrawing = useCallback((clientX: number, clientY: number, v: ViewBox) => {
    const rect = hostRef.current?.getBoundingClientRect()
    if (!rect || rect.width === 0) return [v.x + v.w / 2, v.y + v.h / 2] as const
    return [v.x + ((clientX - rect.left) / rect.width) * v.w, v.y + ((clientY - rect.top) / rect.height) * v.h] as const
  }, [])

  const zoomAround = useCallback(
    (v: ViewBox, factor: number, fx: number, fy: number) => {
      const w = clamp(v.w / factor, base.w / MAX_ZOOM, base.w)
      const k = w / v.w
      return constrain({ x: fx - (fx - v.x) * k, y: fy - (fy - v.y) * k, w, h: v.h * k })
    },
    [base.w, constrain],
  )

  const zoomBy = useCallback(
    (factor: number) => setView((v) => zoomAround(v, factor, v.x + v.w / 2, v.y + v.h / 2)),
    [zoomAround],
  )

  const reset = useCallback(() => setView(base), [base])

  useEffect(() => {
    const el = hostRef.current
    if (!el || !enabled) return
    const onWheel = (e: WheelEvent) => {
      e.preventDefault()
      const factor = Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0018))
      setView((v) => {
        const [fx, fy] = toDrawing(e.clientX, e.clientY, v)
        return zoomAround(v, factor, fx, fy)
      })
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [enabled, toDrawing, zoomAround])

  const startGesture = (v: ViewBox) => {
    const pts = [...pointers.current.values()]
    const cx = pts.reduce((s, p) => s + p.x, 0) / pts.length
    const cy = pts.reduce((s, p) => s + p.y, 0) / pts.length
    const dist = pts.length > 1 ? Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y) : 0
    gesture.current = { view: v, x: cx, y: cy, dist }
  }

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return
    e.currentTarget.setPointerCapture(e.pointerId)
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    startGesture(view)
  }

  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!pointers.current.has(e.pointerId) || !gesture.current) return
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    const rect = hostRef.current?.getBoundingClientRect()
    if (!rect) return
    const g = gesture.current
    const pts = [...pointers.current.values()]
    const cx = pts.reduce((s, p) => s + p.x, 0) / pts.length
    const cy = pts.reduce((s, p) => s + p.y, 0) / pts.length
    const scale = g.view.w / rect.width
    let next: ViewBox = { ...g.view, x: g.view.x - (cx - g.x) * scale, y: g.view.y - (cy - g.y) * scale }
    if (pts.length > 1 && g.dist > 0) {
      const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y)
      const fx = next.x + ((cx - rect.left) / rect.width) * next.w
      const fy = next.y + ((cy - rect.top) / rect.height) * next.h
      next = zoomAround(next, dist / g.dist, fx, fy)
    }
    setView(constrain(next))
  }

  const onPointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    pointers.current.delete(e.pointerId)
    if (pointers.current.size > 0) startGesture(view)
    else gesture.current = null
  }

  return {
    hostRef,
    view,
    zoom: base.w / view.w,
    zoomBy,
    reset,
    handlers: {
      onPointerDown,
      onPointerMove,
      onPointerUp,
      onPointerCancel: onPointerUp,
      onDoubleClick: reset,
    },
  }
}
