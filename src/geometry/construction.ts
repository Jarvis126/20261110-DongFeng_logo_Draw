import { lat } from './lattice'
import { SHAPES, type CornerKind, type ShapeType } from './shapes'
import { UNIT_ROTATIONS } from './spec'
import { distance, rotate, type Vec } from './vec'

export interface Cell {
  id: string
  type: ShapeType
  unit: number
  points: Vec[]
}

const rhombus = (c0: number, a0: number): [number, number][] => [
  [c0, a0],
  [c0 + 1, a0],
  [c0 + 1, a0 + 1],
  [c0, a0 + 1],
]

const UNIT_CELLS: { type: ShapeType; lattice: [number, number][] }[] = [
  { type: 'band', lattice: [[0, 2], [-1, 2], [-1, 3]] },
  { type: 'band', lattice: rhombus(-1, 1) },
  { type: 'band', lattice: rhombus(-2, 1) },
  { type: 'band', lattice: rhombus(-3, 1) },
  { type: 'band', lattice: [[-3, 1], [-2, 1], [-2, 0]] },
  { type: 'leaf', lattice: rhombus(-2, 2) },
  { type: 'leaf', lattice: rhombus(-2, 0) },
]

export const CELLS: Cell[] = UNIT_ROTATIONS.flatMap((angle, unit) =>
  UNIT_CELLS.map((cell, i) => ({
    id: `u${unit}-cell${i}`,
    type: cell.type,
    unit,
    points: cell.lattice.map(([c, a]) => rotate(lat(c, a), angle)),
  })),
)

export const CENTER_HEXAGON: Vec[] = (
  [
    [0, 1],
    [1, 0],
    [1, -1],
    [0, -1],
    [-1, 0],
    [-1, 1],
  ] as const
).map(([c, a]) => lat(c, a))

export interface ConstructionCircle {
  id: string
  unit: number
  shapeId: string
  type: ShapeType
  kind: Exclude<CornerKind, 'sharp'>
  corner: string
  center: Vec
  r: number
  start: Vec
  end: Vec
  sweep: 0 | 1
}

export const CIRCLES: ConstructionCircle[] = SHAPES.flatMap((shape) =>
  shape.corners.flatMap((corner) =>
    corner.arc && corner.kind !== 'sharp'
      ? [
          {
            id: `${shape.id}-${corner.name}`,
            unit: shape.unit,
            shapeId: shape.id,
            type: shape.type,
            kind: corner.kind,
            corner: corner.name,
            center: corner.arc.center,
            r: corner.radius,
            start: corner.arc.start,
            end: corner.arc.end,
            sweep: corner.arc.sweep,
          },
        ]
      : [],
  ),
)

/** Arc centres, merged where circles are concentric (inner bend + nested leaf corner). */
export const CIRCLE_CENTERS: { center: Vec; unit: number; concentric: boolean }[] = (() => {
  const out: { center: Vec; unit: number; concentric: boolean }[] = []
  for (const c of CIRCLES) {
    const hit = out.find((o) => distance(o.center, c.center) < 1e-6)
    if (hit) hit.concentric = true
    else out.push({ center: c.center, unit: c.unit, concentric: false })
  }
  return out
})()

export const TANGENT_POINTS: { p: Vec; unit: number }[] = CIRCLES.flatMap((c) => [
  { p: c.start, unit: c.unit },
  { p: c.end, unit: c.unit },
])

export const SHARP_POINTS: { p: Vec; unit: number; angle: number }[] = SHAPES.flatMap((shape) =>
  shape.corners
    .filter((c) => c.kind === 'sharp')
    .map((c) => ({ p: c.vertex, unit: shape.unit, angle: c.angle })),
)

export function arcSamples(center: Vec, start: Vec, end: Vec, sweep: 0 | 1, steps = 24): Vec[] {
  const a0 = Math.atan2(start[1] - center[1], start[0] - center[0])
  let a1 = Math.atan2(end[1] - center[1], end[0] - center[0])
  if (sweep === 1 && a1 < a0) a1 += Math.PI * 2
  if (sweep === 0 && a1 > a0) a1 -= Math.PI * 2
  const r = distance(center, start)
  return Array.from({ length: steps + 1 }, (_, i) => {
    const t = a0 + ((a1 - a0) * i) / steps
    return [center[0] + Math.cos(t) * r, center[1] + Math.sin(t) * r] as Vec
  })
}

export const LOGO_BOUNDS = (() => {
  let minX = Infinity
  let minY = Infinity
  let maxX = -Infinity
  let maxY = -Infinity
  for (const s of SHAPES) {
    for (const c of s.corners) {
      const pts = c.arc ? arcSamples(c.arc.center, c.arc.start, c.arc.end, c.arc.sweep) : [c.vertex]
      for (const p of pts) {
        minX = Math.min(minX, p[0])
        minY = Math.min(minY, p[1])
        maxX = Math.max(maxX, p[0])
        maxY = Math.max(maxY, p[1])
      }
    }
  }
  return { minX, minY, maxX, maxY, width: maxX - minX, height: maxY - minY }
})()
