import { SPEC, SQRT3 } from './spec'
import type { Vec } from './vec'

/**
 * Lattice coordinates (c, a), counted in grid modules:
 *  - a = index of the horizontal grid line (positive = up)
 *  - c = index of the 60° grid line
 * The third family (120°) is b = -(a + c).
 * Output is drawing space: unit x, origin at the centre of the mark, y pointing down (SVG).
 */
export function lat(c: number, a: number): Vec {
  const s = SPEC.module
  return [((2 * c + a) / SQRT3) * s, -a * s]
}

export type GridFamily = 'h' | 'd60' | 'd120'

/** Unit normal n for each family; the grid line k is the set of points p with n·p = k · module. */
export const FAMILY_NORMALS: Record<GridFamily, Vec> = {
  h: [0, -1],
  d60: [SQRT3 / 2, 1 / 2],
  d120: [-SQRT3 / 2, 1 / 2],
}

export interface GridLine {
  family: GridFamily
  index: number
  from: Vec
  to: Vec
}

export function gridLine(family: GridFamily, index: number, halfLength: number, offset = 0): GridLine {
  const n = FAMILY_NORMALS[family]
  const d: Vec = [-n[1], n[0]]
  const k = index * SPEC.module + offset
  const p: Vec = [n[0] * k, n[1] * k]
  return {
    family,
    index,
    from: [p[0] - d[0] * halfLength, p[1] - d[1] * halfLength],
    to: [p[0] + d[0] * halfLength, p[1] + d[1] * halfLength],
  }
}

export function gridLines(range: number, halfLength: number): GridLine[] {
  const lines: GridLine[] = []
  for (const family of ['h', 'd60', 'd120'] as const) {
    for (let i = -range; i <= range; i++) lines.push(gridLine(family, i, halfLength))
  }
  return lines
}
