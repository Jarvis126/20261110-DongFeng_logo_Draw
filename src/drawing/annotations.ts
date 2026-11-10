import { lat } from '../geometry/lattice'
import { cornerOf } from '../geometry/shapes'
import { SPEC, UNIT_ROTATIONS } from '../geometry/spec'
import { add, fromAngle, rotate, type Vec } from '../geometry/vec'

const polar = (origin: Vec, deg: number, r: number): Vec => add(origin, fromAngle(deg, r))

export interface DiameterLabel {
  text: string
  center: Vec
  r: number
  /** Where the leader touches the circle (SVG degrees, y down). */
  angle: number
  at: Vec
  anchor: 'start' | 'middle' | 'end'
}

const bandOuter = cornerOf('u0-band', 'outerBendA')
const leafRound = cornerOf('u0-leafInner', 'round')

export const DIAMETER_LABELS: DiameterLabel[] = [
  {
    text: `φ${SPEC.bandOuterRadius * 2}x`,
    center: bandOuter.arc!.center,
    r: bandOuter.radius,
    angle: 72,
    at: [3.4, -6.9],
    anchor: 'middle',
  },
  {
    text: `φ${SPEC.leafOuterRadius * 2}x`,
    center: leafRound.arc!.center,
    r: leafRound.radius,
    angle: 38,
    at: [-8.2, -1.2],
    anchor: 'start',
  },
]

/**
 * Leader for the two concentric small circles, drawn on the unit that sits on the right of the mark
 * so the label lands in free space. Used when the magnified detail is hidden.
 */
const nestedCenter = rotate(cornerOf('u0-band', 'innerBendA').arc!.center, UNIT_ROTATIONS[1])
export const NESTED_LABEL = {
  lines: [`φ${SPEC.bandInnerRadius * 2}x`, `φ${SPEC.leafInnerRadius * 2}x`],
  center: nestedCenter,
  r: SPEC.bandInnerRadius,
  elbow: [37.5, nestedCenter[1]] as Vec,
  at: [38.6, nestedCenter[1]] as Vec,
}

export interface AngleMark {
  vertex: Vec
  from: number
  to: number
  r: number
  text: string
  at: Vec
}

function angleMark(c: number, a: number, unit: number, from: number, to: number, r: number, labelDir: number, labelR: number, text: string): AngleMark {
  const rot = UNIT_ROTATIONS[unit]
  const vertex = rotate(lat(c, a), rot)
  return { vertex, from: from + rot, to: to + rot, r, text, at: polar(vertex, labelDir + rot, labelR) }
}

/** Spread over the three units so they stay clear of the dimension chain and the detail callout. */
export const ANGLE_MARKS: AngleMark[] = [
  angleMark(-1, 3, 2, -120, -60, 4.2, -90, 6.6, '60°'),
  angleMark(0, 2, 1, -120, 0, 3.2, -58, 6.8, '120°'),
]

/** Same marks on the first unit, used while only that unit is highlighted. */
export const ANGLE_MARKS_FOCUS: AngleMark[] = [
  angleMark(-1, 3, 0, -120, -60, 4.2, -90, 6.6, '60°'),
  angleMark(0, 2, 0, -120, 0, 3.2, -58, 6.8, '120°'),
]

const focusNested = cornerOf('u0-band', 'innerBendA').arc!.center
export const NESTED_LABEL_FOCUS = {
  text: `φ${SPEC.bandInnerRadius * 2}x / φ${SPEC.leafInnerRadius * 2}x`,
  center: focusNested,
  r: SPEC.bandInnerRadius,
  at: [focusNested[0], -40.8] as Vec,
}

const grid = SPEC.module

function xOnSegmentAtY(a: Vec, b: Vec, y: number) {
  return a[0] + ((y - a[1]) / (b[1] - a[1])) * (b[0] - a[0])
}

const bandFarTip = cornerOf('u0-band', 'tipD').vertex
const bandFarBend = cornerOf('u0-band', 'outerBendB').arc!.start

export const CHAIN = {
  /** Dimension line for the shapes. */
  x: -40.6,
  /** Dimension line for the grid module. */
  gridX: -46.2,
  gridLines: [-3 * grid, -2 * grid, -grid],
  leafTop: -3 * grid + SPEC.leafInset,
  leafBottom: -2 * grid - SPEC.leafInset,
  bandTop: -2 * grid + SPEC.bandInset,
  bandBottom: -grid - SPEC.bandInset,
  /** x where each extension line leaves the object. */
  starts: {
    leafTop: cornerOf('u0-leafOuter', 'round').arc!.end[0],
    leafBottom: cornerOf('u0-leafOuter', 'acuteA').vertex[0],
    bandTop: cornerOf('u0-band', 'outerBendB').arc!.end[0],
    bandBottom: xOnSegmentAtY(bandFarTip, bandFarBend, -grid - SPEC.bandInset),
  },
}

export const SCALE_BAR = { origin: [-48, 47.6] as Vec, length: grid }

export const DETAIL = {
  focus: [-0.75, -24.95] as Vec,
  radius: 3.15,
  at: [38.7, -38.7] as Vec,
  size: 12.3,
}

export const DETAIL_GRID_POINT = lat(-1, 2)
