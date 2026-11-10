import { describe, expect, it } from 'vitest'
import { CIRCLES, CIRCLE_CENTERS } from './construction'
import { cornerOf, SHAPES } from './shapes'
import { GAP, SPEC } from './spec'
import { cross, distance, dot, normalize, rotate, sub, type Vec } from './vec'

const distanceToLine = (p: Vec, a: Vec, dir: Vec) => Math.abs(cross(normalize(dir), sub(p, a)))

describe('logo construction geometry', () => {
  it('builds three identical units of one band and two leaves', () => {
    expect(SHAPES).toHaveLength(9)
    for (const role of ['band', 'leafOuter', 'leafInner'] as const) {
      const [u0, u1, u2] = [0, 1, 2].map((u) => SHAPES.find((s) => s.unit === u && s.role === role)!)
      u0.corners.forEach((c, i) => {
        const r1 = rotate(c.vertex, 120)
        const r2 = rotate(c.vertex, 240)
        expect(distance(r1, u1.corners[i].vertex)).toBeLessThan(1e-9)
        expect(distance(r2, u2.corners[i].vertex)).toBeLessThan(1e-9)
      })
    }
  })

  it('only uses 60°, 120° and 240° corners', () => {
    const band = SHAPES.find((s) => s.role === 'band')!
    expect(band.corners.map((c) => c.angle)).toEqual([60, 120, 120, 240, 60, 120, 120, 240])
    const leaf = SHAPES.find((s) => s.role === 'leafOuter')!
    expect(leaf.corners.map((c) => c.angle)).toEqual([120, 60, 120, 60])
  })

  it('keeps the band and leaf widths on the module', () => {
    const band = SHAPES.find((s) => s.id === 'u0-band')!
    const top = band.inset[7]
    const bottom = band.inset[2]
    expect(Math.abs(top[1] - bottom[1])).toBeCloseTo(SPEC.module - 2 * SPEC.bandInset, 9)
    const leaf = SHAPES.find((s) => s.id === 'u0-leafOuter')!
    expect(Math.abs(leaf.inset[0][1] - leaf.inset[3][1])).toBeCloseTo(SPEC.module - 2 * SPEC.leafInset, 9)
  })

  it('leaves a 1x gap between a band and the leaf that nests into it', () => {
    const bandTop = cornerOf('u0-band', 'innerBendA')
    const leafSmall = cornerOf('u0-leafOuter', 'small')
    expect(GAP).toBe(1)
    expect(distanceToLine(leafSmall.vertex, bandTop.vertex, bandTop.dirIn)).toBeCloseTo(GAP, 9)
    expect(distanceToLine(leafSmall.vertex, bandTop.vertex, bandTop.dirOut)).toBeCloseTo(GAP, 9)
  })

  it('makes the inner bend and the nested leaf corner concentric', () => {
    const pairs = [
      ['u0-band', 'innerBendA', 'u0-leafOuter'],
      ['u0-band', 'innerBendB', 'u0-leafInner'],
    ] as const
    for (const [bandId, bend, leafId] of pairs) {
      const a = cornerOf(bandId, bend).arc!.center
      const b = cornerOf(leafId, 'small').arc!.center
      expect(distance(a, b)).toBeLessThan(1e-9)
    }
    expect(CIRCLE_CENTERS.filter((c) => c.concentric)).toHaveLength(6)
  })

  it('draws every arc tangent to both neighbouring edges', () => {
    for (const shape of SHAPES) {
      for (const c of shape.corners) {
        if (!c.arc) continue
        expect(distanceToLine(c.arc.center, c.vertex, c.dirIn)).toBeCloseTo(c.radius, 9)
        expect(distanceToLine(c.arc.center, c.vertex, c.dirOut)).toBeCloseTo(c.radius, 9)
        expect(dot(sub(c.arc.start, c.arc.center), c.dirIn)).toBeCloseTo(0, 9)
        expect(dot(sub(c.arc.end, c.arc.center), c.dirOut)).toBeCloseTo(0, 9)
      }
    }
  })

  it('derives all radii from two base radii on the grid', () => {
    const outer = CIRCLES.filter((c) => c.kind === 'outer')
    for (const c of outer) {
      const inset = c.type === 'band' ? SPEC.bandInset : SPEC.leafInset
      expect(c.r + inset).toBeCloseTo(SPEC.bandOuterRadius + SPEC.bandInset, 9)
    }
    expect(SPEC.bandInnerRadius - SPEC.bandInset).toBeCloseTo(SPEC.leafInnerRadius + SPEC.leafInset, 9)
  })
})
