import { lat } from './lattice'
import { SPEC, UNIT_ROTATIONS } from './spec'
import {
  add,
  cross,
  dot,
  lineIntersection,
  mul,
  normalize,
  perp,
  pt,
  fmt,
  rotate,
  signedArea,
  sub,
  type Vec,
} from './vec'

export type ShapeType = 'band' | 'leaf'
export type ShapeRole = 'band' | 'leafOuter' | 'leafInner'
export type CornerKind = 'sharp' | 'outer' | 'inner'

interface ShapeTemplate {
  role: ShapeRole
  type: ShapeType
  /** Lattice coordinates (c, a) of the cell outline. */
  vertices: readonly (readonly [number, number])[]
  kinds: readonly CornerKind[]
  names: readonly string[]
}

/**
 * One "unit" of the mark is a Z-shaped band plus the two leaves that nest into its inner bends.
 * The band covers 3 rhombic cells and 2 half cells; each leaf is a single rhombic cell.
 * The unit is point-symmetric about its own centre, so both leaves are congruent.
 */
const BAND: ShapeTemplate = {
  role: 'band',
  type: 'band',
  vertices: [
    [-1, 3],
    [0, 2],
    [0, 1],
    [-2, 1],
    [-2, 0],
    [-3, 1],
    [-3, 2],
    [-1, 2],
  ],
  kinds: ['sharp', 'sharp', 'outer', 'inner', 'sharp', 'sharp', 'outer', 'inner'],
  names: ['tipA', 'tipB', 'outerBendA', 'innerBendB', 'tipC', 'tipD', 'outerBendB', 'innerBendA'],
}

const LEAF_OUTER: ShapeTemplate = {
  role: 'leafOuter',
  type: 'leaf',
  vertices: [
    [-1, 2],
    [-2, 2],
    [-2, 3],
    [-1, 3],
  ],
  kinds: ['inner', 'sharp', 'outer', 'sharp'],
  names: ['small', 'acuteA', 'round', 'acuteB'],
}

const LEAF_INNER: ShapeTemplate = {
  role: 'leafInner',
  type: 'leaf',
  vertices: [
    [-2, 1],
    [-1, 1],
    [-1, 0],
    [-2, 0],
  ],
  kinds: ['inner', 'sharp', 'outer', 'sharp'],
  names: ['small', 'acuteA', 'round', 'acuteB'],
}

export const TEMPLATES = [BAND, LEAF_OUTER, LEAF_INNER] as const

export interface Arc {
  center: Vec
  start: Vec
  end: Vec
  sweep: 0 | 1
}

export interface Corner {
  name: string
  kind: CornerKind
  /** Grid point the corner is built on. */
  base: Vec
  /** Corner of the inset polygon, before rounding. */
  vertex: Vec
  /** Interior angle in degrees (60, 120 or 240). */
  angle: number
  radius: number
  /** Direction of the incoming and outgoing edge at the inset vertex. */
  dirIn: Vec
  dirOut: Vec
  arc?: Arc
}

export interface Shape {
  id: string
  type: ShapeType
  role: ShapeRole
  unit: number
  base: Vec[]
  inset: Vec[]
  corners: Corner[]
  d: string
}

export const insetFor = (type: ShapeType) => (type === 'band' ? SPEC.bandInset : SPEC.leafInset)

export function radiusFor(type: ShapeType, kind: CornerKind) {
  if (kind === 'sharp') return 0
  if (type === 'band') return kind === 'outer' ? SPEC.bandOuterRadius : SPEC.bandInnerRadius
  return kind === 'outer' ? SPEC.leafOuterRadius : SPEC.leafInnerRadius
}

export function insetPolygon(poly: readonly Vec[], amount: number): Vec[] {
  const sign = Math.sign(signedArea(poly))
  const n = poly.length
  const lines = poly.map((p, i) => {
    const d = normalize(sub(poly[(i + 1) % n], p))
    return { p: add(p, mul(perp(d), sign * amount)), d }
  })
  return poly.map((_, i) => {
    const prev = lines[(i - 1 + n) % n]
    const cur = lines[i]
    return lineIntersection(prev.p, prev.d, cur.p, cur.d)
  })
}

function buildCorners(
  base: readonly Vec[],
  inset: readonly Vec[],
  template: ShapeTemplate,
): Corner[] {
  const n = inset.length
  const winding = Math.sign(signedArea(inset))
  return inset.map((vertex, i) => {
    const prev = inset[(i - 1 + n) % n]
    const next = inset[(i + 1) % n]
    const dirIn = normalize(sub(vertex, prev))
    const dirOut = normalize(sub(next, vertex))
    const turn = Math.atan2(cross(dirIn, dirOut), dot(dirIn, dirOut))
    const turnDeg = (Math.abs(turn) * 180) / Math.PI
    const convex = Math.sign(turn) === winding
    const angle = Math.round(convex ? 180 - turnDeg : 180 + turnDeg)
    const kind = template.kinds[i]
    const radius = radiusFor(template.type, kind)
    const corner: Corner = {
      name: template.names[i],
      kind,
      base: base[i],
      vertex,
      angle,
      radius,
      dirIn,
      dirOut,
    }
    if (radius > 0) {
      const t = radius * Math.tan(Math.abs(turn) / 2)
      const start = sub(vertex, mul(dirIn, t))
      const end = add(vertex, mul(dirOut, t))
      const center = add(start, mul(perp(dirIn), Math.sign(turn) * radius))
      corner.arc = { center, start, end, sweep: turn > 0 ? 1 : 0 }
    }
    return corner
  })
}

export function cornersToPath(corners: readonly Corner[]): string {
  const first = corners[0]
  let d = `M${pt(first.arc ? first.arc.end : first.vertex)}`
  for (let i = 1; i <= corners.length; i++) {
    const c = corners[i % corners.length]
    if (c.arc) {
      d += `L${pt(c.arc.start)}A${fmt(c.radius)} ${fmt(c.radius)} 0 0 ${c.arc.sweep} ${pt(c.arc.end)}`
    } else if (i < corners.length) {
      d += `L${pt(c.vertex)}`
    }
  }
  return `${d}Z`
}

export const polygonPath = (poly: readonly Vec[]) =>
  `M${poly.map((p) => pt(p)).join('L')}Z`

export function buildShape(template: ShapeTemplate, unit: number): Shape {
  const angle = UNIT_ROTATIONS[unit]
  const base = template.vertices.map(([c, a]) => rotate(lat(c, a), angle))
  const inset = insetPolygon(base, insetFor(template.type))
  const corners = buildCorners(base, inset, template)
  return {
    id: `u${unit}-${template.role}`,
    type: template.type,
    role: template.role,
    unit,
    base,
    inset,
    corners,
    d: cornersToPath(corners),
  }
}

export const SHAPES: Shape[] = UNIT_ROTATIONS.flatMap((_, unit) =>
  TEMPLATES.map((template) => buildShape(template, unit)),
)

export const shapeById = (id: string) => {
  const shape = SHAPES.find((s) => s.id === id)
  if (!shape) throw new Error(`Unknown shape ${id}`)
  return shape
}

export const cornerOf = (shapeId: string, name: string) => {
  const corner = shapeById(shapeId).corners.find((c) => c.name === name)
  if (!corner) throw new Error(`Unknown corner ${shapeId}.${name}`)
  return corner
}
