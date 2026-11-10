/**
 * Every dimension is expressed in the base unit x.
 * Values were measured from the original artwork (1674 px PNG, 1x ≈ 19.45 px)
 * and snapped to the nearest quarter unit.
 */
export const SPEC = {
  /** Distance between two parallel grid lines of the 60° triangular grid. */
  module: 12,
  /** Bands are pulled back from the grid lines by this amount. */
  bandInset: 0.75,
  /** Leaves are pulled back from the grid lines by this amount. */
  leafInset: 0.25,
  /** Outer bend of a band (convex 120° corner). */
  bandOuterRadius: 9,
  /** Inner bend of a band (concave 240° corner). */
  bandInnerRadius: 2.75,
  /** Round corner of a leaf (convex 120° corner, faces outward or the centre). */
  leafOuterRadius: 9.5,
  /** Small corner of a leaf that nests into a band's inner bend. */
  leafInnerRadius: 1.75,
} as const

export const SQRT3 = Math.sqrt(3)

export const GAP = SPEC.bandInset + SPEC.leafInset
export const BAND_WIDTH = SPEC.module - 2 * SPEC.bandInset
export const LEAF_WIDTH = SPEC.module - 2 * SPEC.leafInset
/** Side length of one grid triangle. */
export const EDGE = (2 * SPEC.module) / SQRT3
/** Radius of the circle through the outermost grid points the mark reaches (√7 · edge). */
export const OUTER_RADIUS = Math.sqrt(7) * EDGE
/** Base radius on the grid before the insets are applied: R + inset is identical for bands and leaves. */
export const BASE_OUTER_RADIUS = SPEC.bandOuterRadius + SPEC.bandInset
export const BASE_INNER_RADIUS = SPEC.leafInnerRadius + SPEC.leafInset

export const COLORS = {
  band: '#2855FF',
  leaf: '#00BBFF',
} as const

export const UNIT_ROTATIONS = [0, 120, 240] as const

/** Placement of `public/reference/original-transparent.png` in drawing space (x units, y down). */
export const ORIGINAL_OVERLAY = {
  href: 'reference/original-transparent.png',
  x: -34.1922,
  y: -36.0245,
  width: 67.253,
  height: 71.7262,
  rotate: 0.3271,
} as const

/** Best-fit comparison against the original 1674 px artwork. */
export const FIDELITY = {
  pxPerUnit: 19.45,
  meanDeviationPx: 0.9,
  unitTiltDeg: 1.2,
} as const

export const formatX = (value: number) => {
  const rounded = Math.round(value * 100) / 100
  return `${rounded}x`
}
