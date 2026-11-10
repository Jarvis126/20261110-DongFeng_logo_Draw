export type Vec = readonly [number, number]

export const add = (a: Vec, b: Vec): Vec => [a[0] + b[0], a[1] + b[1]]
export const sub = (a: Vec, b: Vec): Vec => [a[0] - b[0], a[1] - b[1]]
export const mul = (a: Vec, k: number): Vec => [a[0] * k, a[1] * k]
export const dot = (a: Vec, b: Vec) => a[0] * b[0] + a[1] * b[1]
export const cross = (a: Vec, b: Vec) => a[0] * b[1] - a[1] * b[0]
export const length = (a: Vec) => Math.hypot(a[0], a[1])
export const distance = (a: Vec, b: Vec) => length(sub(a, b))
export const normalize = (a: Vec): Vec => mul(a, 1 / length(a))
export const perp = (a: Vec): Vec => [-a[1], a[0]]
export const lerp = (a: Vec, b: Vec, t: number): Vec => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
]
export const midpoint = (a: Vec, b: Vec): Vec => lerp(a, b, 0.5)
export const fromAngle = (deg: number, r = 1): Vec => {
  const t = (deg * Math.PI) / 180
  return [Math.cos(t) * r, Math.sin(t) * r]
}
export const angleOf = (a: Vec) => (Math.atan2(a[1], a[0]) * 180) / Math.PI

export function rotate(a: Vec, deg: number, origin: Vec = [0, 0]): Vec {
  const t = (deg * Math.PI) / 180
  const c = Math.cos(t)
  const s = Math.sin(t)
  const x = a[0] - origin[0]
  const y = a[1] - origin[1]
  return [origin[0] + x * c - y * s, origin[1] + x * s + y * c]
}

export function signedArea(poly: readonly Vec[]) {
  let area = 0
  for (let i = 0; i < poly.length; i++) {
    area += cross(poly[i], poly[(i + 1) % poly.length])
  }
  return area / 2
}

export function lineIntersection(p1: Vec, d1: Vec, p2: Vec, d2: Vec): Vec {
  const denom = cross(d1, d2)
  const t = cross(sub(p2, p1), d2) / denom
  return add(p1, mul(d1, t))
}

export const fmt = (n: number, digits = 3) => {
  const v = Number(n.toFixed(digits))
  return Object.is(v, -0) ? '0' : String(v)
}

export const pt = (v: Vec, digits = 3) => `${fmt(v[0], digits)} ${fmt(v[1], digits)}`
