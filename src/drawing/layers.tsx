import type { ReactNode } from 'react'
import {
  CELLS,
  CENTER_HEXAGON,
  CIRCLE_CENTERS,
  CIRCLES,
  TANGENT_POINTS,
} from '../geometry/construction'
import { FAMILY_NORMALS, gridLine, type GridFamily } from '../geometry/lattice'
import { polygonPath, SHAPES, type Shape } from '../geometry/shapes'
import { COLORS, OUTER_RADIUS, SPEC } from '../geometry/spec'
import { add, distance, fromAngle, mul, normalize, pt, sub, type Vec } from '../geometry/vec'
import {
  ANGLE_MARKS,
  ANGLE_MARKS_FOCUS,
  CHAIN,
  DETAIL,
  DETAIL_GRID_POINT,
  DIAMETER_LABELS,
  NESTED_LABEL,
  NESTED_LABEL_FOCUS,
  SCALE_BAR,
} from './annotations'
import type { DrawingOptions, Scope } from './options'
import { FONT_STACK, type DrawingTheme } from './theme'
import type { ViewBox } from './viewbox'

export interface LayerProps {
  theme: DrawingTheme
  /** One reference pixel (1/1000 of the visible width) in drawing units. */
  u: number
  options: DrawingOptions
  /** Visible region; grid lines are trimmed to it so the drawing never needs an outer clip. */
  viewBox: ViewBox
}

const inScope = (scope: Scope, unit: number) =>
  scope === 'all' || (scope === 'focus' && unit === 0)

const FAMILIES: GridFamily[] = ['h', 'd60', 'd120']

/** Liang–Barsky clip of segment a→b against the view box. */
function clipToView(a: Vec, b: Vec, v: ViewBox): [Vec, Vec] | null {
  let t0 = 0
  let t1 = 1
  const dx = b[0] - a[0]
  const dy = b[1] - a[1]
  const checks: [number, number][] = [
    [-dx, a[0] - v.x],
    [dx, v.x + v.w - a[0]],
    [-dy, a[1] - v.y],
    [dy, v.y + v.h - a[1]],
  ]
  for (const [p, q] of checks) {
    if (p === 0) {
      if (q < 0) return null
      continue
    }
    const t = q / p
    if (p < 0) t0 = Math.max(t0, t)
    else t1 = Math.min(t1, t)
    if (t0 > t1) return null
  }
  return [
    [a[0] + dx * t0, a[1] + dy * t0],
    [a[0] + dx * t1, a[1] + dy * t1],
  ]
}

function gridPathIn(v: ViewBox, offset = 0, only?: number) {
  const corners: Vec[] = [
    [v.x, v.y],
    [v.x + v.w, v.y],
    [v.x, v.y + v.h],
    [v.x + v.w, v.y + v.h],
  ]
  const reach = Math.hypot(v.w, v.h) + Math.hypot(v.x + v.w / 2, v.y + v.h / 2)
  let d = ''
  for (const family of FAMILIES) {
    const n = FAMILY_NORMALS[family]
    const proj = corners.map((c) => (n[0] * c[0] + n[1] * c[1] - offset) / SPEC.module)
    const lo = Math.floor(Math.min(...proj))
    const hi = Math.ceil(Math.max(...proj))
    for (let k = lo; k <= hi; k++) {
      if (only !== undefined && k !== only) continue
      const line = gridLine(family, k, reach, offset)
      const seg = clipToView(line.from, line.to, v)
      if (seg) d += `M${pt(seg[0])}L${pt(seg[1])}`
    }
  }
  return d
}

/** Short grid segments around one point, for the magnified detail. */
function localGridPath(center: Vec, radius: number) {
  let d = ''
  for (const family of FAMILIES) {
    const n = FAMILY_NORMALS[family]
    const along: Vec = [-n[1], n[0]]
    const offset = (n[0] * center[0] + n[1] * center[1]) / SPEC.module
    for (let k = Math.floor(offset - radius / SPEC.module); k <= Math.ceil(offset + radius / SPEC.module); k++) {
      const foot = add(mul(n, k * SPEC.module), mul(along, along[0] * center[0] + along[1] * center[1]))
      d += `M${pt(sub(foot, mul(along, radius)))}L${pt(add(foot, mul(along, radius)))}`
    }
  }
  return d
}

const arcPath = (center: Vec, r: number, fromDeg: number, toDeg: number) => {
  const a = add(center, fromAngle(fromDeg, r))
  const b = add(center, fromAngle(toDeg, r))
  const large = Math.abs(toDeg - fromDeg) > 180 ? 1 : 0
  const sweep = toDeg > fromDeg ? 1 : 0
  return `M${pt(a)}A${r} ${r} 0 ${large} ${sweep} ${pt(b)}`
}

interface TextProps {
  at: Vec
  u: number
  theme: DrawingTheme
  size?: number
  anchor?: 'start' | 'middle' | 'end'
  weight?: number
  muted?: boolean
  halo?: boolean
  fill?: string
  rotate?: number
  children: ReactNode
}

export function Text({
  at,
  u,
  theme,
  size = 13,
  anchor = 'middle',
  weight = 500,
  muted,
  halo = true,
  fill,
  rotate,
  children,
}: TextProps) {
  return (
    <text
      x={at[0]}
      y={at[1] + size * u * 0.36}
      fontSize={size * u}
      fontFamily={FONT_STACK}
      fontWeight={weight}
      textAnchor={anchor}
      fill={fill ?? (muted ? theme.textMuted : theme.text)}
      stroke={halo ? theme.halo : undefined}
      strokeWidth={halo ? 3.4 * u : undefined}
      strokeLinejoin="round"
      paintOrder="stroke"
      transform={rotate ? `rotate(${rotate} ${at[0]} ${at[1]})` : undefined}
    >
      {children}
    </text>
  )
}

export function GridLayer({ theme, u, options, viewBox }: LayerProps) {
  return (
    <g>
      {options.halfGrid && (
        <path
          d={gridPathIn(viewBox, SPEC.module / 2)}
          stroke={theme.grid}
          strokeWidth={0.8 * u}
          strokeDasharray={`${3 * u} ${4 * u}`}
          fill="none"
        />
      )}
      <path d={gridPathIn(viewBox)} stroke={theme.grid} strokeWidth={1 * u} fill="none" />
    </g>
  )
}

export function GridOverLogo({ theme, u, options, viewBox, clipId }: LayerProps & { clipId: string }) {
  if (options.logo !== 'mono' && options.logo !== 'color') return null
  const stroke = options.logo === 'mono' ? theme.gridOverLogo : 'rgba(255,255,255,0.26)'
  return (
    <g clipPath={`url(#${clipId})`}>
      <path d={gridPathIn(viewBox)} stroke={stroke} strokeWidth={1 * u} fill="none" />
    </g>
  )
}

export function AxesLayer({ theme, u, viewBox }: LayerProps) {
  return (
    <g fill="none">
      <path
        d={gridPathIn(viewBox, 0, 0)}
        stroke={theme.axis}
        strokeWidth={1.1 * u}
        strokeDasharray={`${14 * u} ${4 * u} ${2 * u} ${4 * u}`}
      />
      <circle
        r={OUTER_RADIUS}
        stroke={theme.axis}
        strokeWidth={1 * u}
        strokeDasharray={`${5 * u} ${5 * u}`}
      />
      <path d={polygonPath(CENTER_HEXAGON)} stroke={theme.axis} strokeWidth={1 * u} strokeDasharray={`${5 * u} ${5 * u}`} />
    </g>
  )
}

const cellTint = (type: 'band' | 'leaf', theme: DrawingTheme) => {
  const alpha = theme.name === 'dark' ? (type === 'band' ? 0.3 : 0.26) : type === 'band' ? 0.13 : 0.16
  const hex = type === 'band' ? COLORS.band : COLORS.leaf
  const n = parseInt(hex.slice(1), 16)
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${alpha})`
}

export function CellsLayer({ theme, u, options }: LayerProps) {
  return (
    <g strokeLinejoin="round">
      {CELLS.map((cell) => {
        const strong = inScope(options.cells, cell.unit)
        return (
          <path
            key={cell.id}
            d={polygonPath(cell.points)}
            fill={strong ? cellTint(cell.type, theme) : 'none'}
            stroke={strong ? theme.cellStroke : theme.guideFaint}
            strokeWidth={(strong ? 1.3 : 1) * u}
          />
        )
      })}
    </g>
  )
}

function shapeFill(shape: Shape, theme: DrawingTheme, options: DrawingOptions) {
  const focus = options.logoScope === 'all' || shape.unit === 0
  if (options.logo === 'color') return focus ? (shape.type === 'band' ? COLORS.band : COLORS.leaf) : theme.monoGhost
  if (options.logo === 'mono') return focus ? theme.mono : theme.monoGhost
  return 'none'
}

export function LogoLayer({ theme, u, options }: LayerProps) {
  if (options.logo === 'off') return null
  const outline = options.logo === 'outline'
  return (
    <g>
      {SHAPES.map((shape) => {
        const focus = options.logoScope === 'all' || shape.unit === 0
        const edge = outline
          ? focus
            ? theme.guide
            : theme.guideFaint
          : options.logo === 'color' && theme.logoEdge && focus
            ? theme.logoEdge
            : undefined
        return (
          <path
            key={shape.id}
            d={shape.d}
            fill={shapeFill(shape, theme, options)}
            stroke={edge}
            strokeWidth={edge ? (outline ? 1.4 : 1.1) * u : undefined}
          />
        )
      })}
    </g>
  )
}

export function LogoClip({ id }: { id: string }) {
  return (
    <clipPath id={id}>
      {SHAPES.map((shape) => (
        <path key={shape.id} d={shape.d} />
      ))}
    </clipPath>
  )
}

export function InsetsLayer({ theme, u, options }: LayerProps) {
  return (
    <g strokeLinejoin="miter">
      {SHAPES.filter((s) => inScope(options.insets, s.unit)).map((shape) => (
        <path
          key={shape.id}
          d={polygonPath(shape.inset)}
          fill={theme.mono}
          stroke={theme.guide}
          strokeWidth={1 * u}
        />
      ))}
    </g>
  )
}

export function CirclesLayer({ theme, u, options }: LayerProps) {
  const circles = CIRCLES.filter((c) => inScope(options.circles, c.unit))
  const lead = (unit: number) => unit === 0 || options.circles === 'focus'
  return (
    <g fill="none">
      {circles.map((c) => (
        <circle
          key={c.id}
          cx={c.center[0]}
          cy={c.center[1]}
          r={c.r}
          stroke={theme.guide}
          strokeWidth={0.85 * u}
          strokeOpacity={lead(c.unit) ? 0.9 : 0.42}
        />
      ))}
      {circles
        .filter((c) => lead(c.unit))
        .map((c) => (
          <path
            key={`${c.id}-arc`}
            d={`M${pt(c.start)}A${c.r} ${c.r} 0 0 ${c.sweep} ${pt(c.end)}`}
            stroke={theme.guide}
            strokeWidth={1.8 * u}
            strokeLinecap="round"
          />
        ))}
    </g>
  )
}

export function PointsLayer({ theme, u, options }: LayerProps) {
  const scope: Scope = options.circles === 'off' ? 'all' : options.circles
  return (
    <g>
      {TANGENT_POINTS.filter((p) => p.unit === 0 && inScope(scope, p.unit)).map((p, i) => (
        <circle
          key={`t${i}`}
          cx={p.p[0]}
          cy={p.p[1]}
          r={2.3 * u}
          fill={theme.background}
          stroke={theme.point}
          strokeWidth={1.1 * u}
        />
      ))}
      {CIRCLE_CENTERS.filter((c) => inScope(scope, c.unit)).map((c, i) => (
        <circle key={`c${i}`} cx={c.center[0]} cy={c.center[1]} r={2.6 * u} fill={theme.point} />
      ))}
    </g>
  )
}

function leaderEnd(from: Vec, at: Vec, text: string, size: number, anchor: 'start' | 'middle' | 'end', u: number): Vec {
  const w = text.length * 0.56 * size * u
  const h = size * u
  const pad = 4 * u
  const x0 = anchor === 'start' ? at[0] : anchor === 'middle' ? at[0] - w / 2 : at[0] - w
  const box = { x0: x0 - pad, x1: x0 + w + pad, y0: at[1] - h / 2 - pad, y1: at[1] + h / 2 + pad }
  return [Math.min(Math.max(from[0], box.x0), box.x1), Math.min(Math.max(from[1], box.y0), box.y1)]
}

export function LabelsLayer({ theme, u, options }: LayerProps) {
  const showCircleLabels = options.labels && options.circles !== 'off'
  const focused = options.circles === 'focus' || (options.circles === 'off' && options.logoScope === 'focus')
  const marks = focused ? ANGLE_MARKS_FOCUS : ANGLE_MARKS
  return (
    <g>
      {options.labels && marks.map((m) => {
        const legA = add(m.vertex, fromAngle(m.from, m.r + 3))
        const legB = add(m.vertex, fromAngle(m.to, m.r + 3))
        return (
          <g key={m.text}>
            <path
              d={`M${pt(legA)}L${pt(m.vertex)}L${pt(legB)}`}
              fill="none"
              stroke={theme.dim}
              strokeWidth={1 * u}
            />
            <path d={arcPath(m.vertex, m.r, m.from, m.to)} fill="none" stroke={theme.dim} strokeWidth={1 * u} />
            <circle cx={m.vertex[0]} cy={m.vertex[1]} r={2.2 * u} fill={theme.point} />
            <Text at={m.at} u={u} theme={theme} size={12}>
              {m.text}
            </Text>
          </g>
        )
      })}
      {showCircleLabels &&
        DIAMETER_LABELS.map((l) => {
          const p = add(l.center, fromAngle(l.angle, l.r))
          const end = leaderEnd(p, l.at, l.text, 13, l.anchor, u)
          return (
            <g key={l.text}>
              <path d={`M${pt(p)}L${pt(end)}`} stroke={theme.dim} strokeWidth={1 * u} />
              <circle cx={p[0]} cy={p[1]} r={2.2 * u} fill={theme.point} />
              <Text at={l.at} u={u} theme={theme} anchor={l.anchor}>
                {l.text}
              </Text>
            </g>
          )
        })}
      {showCircleLabels && !options.detail && focused && (
        <g>
          <path
            d={`M${pt(add(NESTED_LABEL_FOCUS.center, [0, -NESTED_LABEL_FOCUS.r]))}V${NESTED_LABEL_FOCUS.at[1] + 1.1}`}
            stroke={theme.dim}
            strokeWidth={1 * u}
          />
          <circle
            cx={NESTED_LABEL_FOCUS.center[0]}
            cy={NESTED_LABEL_FOCUS.center[1] - NESTED_LABEL_FOCUS.r}
            r={2.2 * u}
            fill={theme.point}
          />
          <Text at={NESTED_LABEL_FOCUS.at} u={u} theme={theme} size={12}>
            {NESTED_LABEL_FOCUS.text}
          </Text>
        </g>
      )}
      {showCircleLabels && !options.detail && !focused && (
        <g>
          {(() => {
            const p = add(NESTED_LABEL.center, [NESTED_LABEL.r, 0])
            return (
              <>
                <path d={`M${pt(p)}L${pt(NESTED_LABEL.elbow)}`} stroke={theme.dim} strokeWidth={1 * u} />
                <circle cx={p[0]} cy={p[1]} r={2.2 * u} fill={theme.point} />
              </>
            )
          })()}
          {NESTED_LABEL.lines.map((line, i) => (
            <Text
              key={line}
              at={[NESTED_LABEL.at[0], NESTED_LABEL.at[1] + (i === 0 ? -1.05 : 1.05)]}
              u={u}
              theme={theme}
              size={12}
              anchor="start"
            >
              {line}
            </Text>
          ))}
        </g>
      )}
      {options.axes && (
        <g>
          <path
            d={`M${-6 * u} 0H${6 * u}M0 ${-6 * u}V${6 * u}`}
            stroke={theme.point}
            strokeWidth={1.2 * u}
          />
          <Text at={[2.2, 2.4]} u={u} theme={theme} size={12} anchor="start" muted>
            O
          </Text>
        </g>
      )}
    </g>
  )
}

function Tick({ at, u, color }: { at: Vec; u: number; color: string }) {
  const s = 5 * u
  return <path d={`M${pt([at[0] - s, at[1] + s])}L${pt([at[0] + s, at[1] - s])}`} stroke={color} strokeWidth={1.4 * u} />
}

export function DimsLayer({ theme, u }: LayerProps) {
  const { x, gridX, gridLines, leafTop, leafBottom, bandTop, bandBottom, starts } = CHAIN
  const ext = (y: number, from: number) => (
    <path d={`M${from - 0.8} ${y}H${x - 1.1}`} stroke={theme.dim} strokeWidth={0.8 * u} strokeOpacity={0.7} />
  )
  const ys = [leafTop, leafBottom, bandTop, bandBottom]
  const sb = SCALE_BAR
  return (
    <g>
      {ext(leafTop, starts.leafTop)}
      {ext(leafBottom, starts.leafBottom)}
      {ext(bandTop, starts.bandTop)}
      {ext(bandBottom, starts.bandBottom)}
      <path d={`M${x} ${leafTop}V${bandBottom}`} stroke={theme.dim} strokeWidth={1 * u} />
      {ys.map((y) => (
        <Tick key={y} at={[x, y]} u={u} color={theme.dim} />
      ))}
      <Text at={[x + 1.3, (leafTop + leafBottom) / 2]} u={u} theme={theme} anchor="start">
        {`${SPEC.module - 2 * SPEC.leafInset}x`}
      </Text>
      <Text at={[x - 1.2, (leafBottom + bandTop) / 2]} u={u} theme={theme} anchor="end" size={11}>
        {`${SPEC.bandInset + SPEC.leafInset}x`}
      </Text>
      <Text at={[x + 1.3, (bandTop + bandBottom) / 2]} u={u} theme={theme} anchor="start">
        {`${SPEC.module - 2 * SPEC.bandInset}x`}
      </Text>

      <path
        d={`M${gridX} ${gridLines[0]}V${gridLines[gridLines.length - 1]}`}
        stroke={theme.accent}
        strokeWidth={1 * u}
      />
      {gridLines.map((y) => (
        <Tick key={y} at={[gridX, y]} u={u} color={theme.accent} />
      ))}
      {gridLines.slice(1).map((y, i) => (
        <Text
          key={y}
          at={[gridX - 1.2, (y + gridLines[i]) / 2]}
          u={u}
          theme={theme}
          anchor="end"
          fill={theme.accent}
          size={12}
        >
          {`${SPEC.module}x`}
        </Text>
      ))}

      <g>
        <path
          d={`M${sb.origin[0]} ${sb.origin[1]}H${sb.origin[0] + sb.length}`}
          stroke={theme.dim}
          strokeWidth={1.2 * u}
        />
        {Array.from({ length: sb.length + 1 }, (_, i) => {
          const major = i === 0 || i === sb.length || i === sb.length / 2
          const h = (major ? 7 : 4) * u
          return (
            <path
              key={i}
              d={`M${sb.origin[0] + i} ${sb.origin[1]}v${-h}`}
              stroke={theme.dim}
              strokeWidth={1 * u}
            />
          )
        })}
        <rect x={sb.origin[0]} y={sb.origin[1] - 4 * u} width={1} height={4 * u} fill={theme.accent} />
        <Text at={[sb.origin[0] + 0.5, sb.origin[1] + 1.7]} u={u} theme={theme} size={11} weight={600}>
          x
        </Text>
        <Text at={[sb.origin[0] + sb.length, sb.origin[1] + 1.7]} u={u} theme={theme} size={11} muted>
          {`${sb.length}x`}
        </Text>
      </g>
    </g>
  )
}

export function RotationLayer({ theme, u }: LayerProps) {
  const r = 8.2
  return (
    <g fill="none">
      {[0, 120, 240].map((base) => {
        const from = base - 90 + 18
        const to = base - 90 + 102
        const end = add([0, 0], fromAngle(to, r))
        const tangent = fromAngle(to + 90, 1)
        const normal = fromAngle(to, 1)
        const s = 1.25
        const tip = add(end, mul(tangent, s * 0.9))
        const wingA = add(end, mul(normal, s * 0.55))
        const wingB = sub(end, mul(normal, s * 0.55))
        const mid = add([0, 0], fromAngle((from + to) / 2, r + 2.4))
        return (
          <g key={base}>
            <path d={arcPath([0, 0], r, from, to)} stroke={theme.accent} strokeWidth={1.6 * u} />
            <path d={`M${pt(wingA)}L${pt(tip)}L${pt(wingB)}Z`} fill={theme.accent} />
            <Text at={mid} u={u} theme={theme} size={11} fill={theme.accent}>
              120°
            </Text>
          </g>
        )
      })}
    </g>
  )
}

export function OriginalLayer({
  options,
  theme,
  u,
  href,
  overlay,
}: LayerProps & { href: string; overlay: { x: number; y: number; width: number; height: number; rotate: number } }) {
  return (
    <g>
      <image
        href={href}
        x={overlay.x}
        y={overlay.y}
        width={overlay.width}
        height={overlay.height}
        opacity={options.originalOpacity}
        transform={`rotate(${overlay.rotate})`}
        preserveAspectRatio="none"
      />
      {SHAPES.map((shape) => (
        <path key={shape.id} d={shape.d} fill="none" stroke={theme.accent} strokeWidth={1.2 * u} />
      ))}
    </g>
  )
}

export function DetailLayer({ theme, u, options, clipId }: LayerProps & { clipId: string }) {
  const { focus, radius, at, size } = DETAIL
  const k = size / radius
  const ui = u / k
  const dir = normalize(sub(at, focus))
  const from = add(focus, mul(dir, radius))
  const to = sub(at, mul(dir, size))
  const nested = CIRCLES.filter((c) => c.unit === 0 && c.kind === 'inner' && distance(c.center, focus) < 3)
  const showLogo = options.logo !== 'off'
  const gp = DETAIL_GRID_POINT
  const lineH = `M${gp[0] - 6} ${gp[1]}H${gp[0] + 6}`
  const d60 = fromAngle(-60, 6)
  const line60 = `M${pt(sub(gp, d60))}L${pt(add(gp, d60))}`
  const gapX = -2.3
  const leafEdge = -2 * SPEC.module - SPEC.leafInset
  const bandEdge = -2 * SPEC.module + SPEC.bandInset
  const caption: Vec = [at[0] + 1.4, at[1] + size + 1.9]
  return (
    <g>
      <circle cx={focus[0]} cy={focus[1]} r={radius} fill="none" stroke={theme.guide} strokeWidth={1.2 * u} />
      <path d={`M${pt(from)}L${pt(to)}`} stroke={theme.guide} strokeWidth={1 * u} />
      <clipPath id={clipId}>
        <circle cx={at[0]} cy={at[1]} r={size} />
      </clipPath>
      <g clipPath={`url(#${clipId})`}>
        <circle cx={at[0]} cy={at[1]} r={size} fill={theme.background} />
        <g transform={`translate(${at[0]} ${at[1]}) scale(${k}) translate(${-focus[0]} ${-focus[1]})`}>
          <path d={localGridPath(focus, radius * 1.6)} stroke={theme.grid} strokeWidth={1 * ui} fill="none" />
          {SHAPES.filter((s) => s.unit === 0).map((shape) =>
            showLogo ? (
              <path
                key={shape.id}
                d={shape.d}
                fill={
                  options.logo === 'color'
                    ? shape.type === 'band'
                      ? COLORS.band
                      : COLORS.leaf
                    : options.logo === 'mono'
                      ? theme.mono
                      : 'none'
                }
                stroke={options.logo === 'outline' ? theme.guide : undefined}
                strokeWidth={options.logo === 'outline' ? 1.4 * ui : undefined}
              />
            ) : (
              <path
                key={shape.id}
                d={polygonPath(shape.inset)}
                fill={theme.mono}
                stroke={theme.guide}
                strokeWidth={1 * ui}
              />
            ),
          )}
          <path
            d={lineH + line60}
            stroke={theme.accent}
            strokeWidth={1.2 * ui}
            strokeDasharray={`${6 * ui} ${4 * ui}`}
            fill="none"
          />
          {showLogo &&
            nested.map((c) => (
              <circle key={c.id} cx={c.center[0]} cy={c.center[1]} r={c.r} fill="none" stroke={theme.guide} strokeWidth={1 * ui} />
            ))}
          {showLogo && nested[0] && <circle cx={nested[0].center[0]} cy={nested[0].center[1]} r={2.6 * ui} fill={theme.point} />}
          <path d={`M${gapX} ${leafEdge}V${bandEdge}`} stroke={theme.dim} strokeWidth={1.1 * ui} />
          <Tick at={[gapX, leafEdge]} u={ui} color={theme.dim} />
          <Tick at={[gapX, bandEdge]} u={ui} color={theme.dim} />
          <Text at={[gapX - 0.3, (leafEdge + bandEdge) / 2]} u={ui} theme={theme} size={12} anchor="end">
            {`${SPEC.bandInset + SPEC.leafInset}x`}
          </Text>
          {showLogo &&
            nested.map((c) => {
              const label: Vec = c.type === 'band' ? [1.0, -22.95] : [c.center[0], c.center[1] - 0.62]
              return (
                <Text key={`${c.id}-l`} at={label} u={ui} theme={theme} size={11}>
                  {`φ${c.r * 2}x`}
                </Text>
              )
            })}
        </g>
      </g>
      <circle cx={at[0]} cy={at[1]} r={size} fill="none" stroke={theme.guide} strokeWidth={1.3 * u} />
      <g>
        <Text at={caption} u={u} theme={theme} size={11} anchor="start" muted>
          {`细节 ×${Math.round(k * 10) / 10}`}
        </Text>
        <path
          d={`M${caption[0]} ${caption[1] + 2.2}h${3}`}
          stroke={theme.accent}
          strokeWidth={1.2 * u}
          strokeDasharray={`${6 * u} ${4 * u}`}
        />
        <Text at={[caption[0] + 3.6, caption[1] + 2.2]} u={u} theme={theme} size={11} anchor="start" muted>
          网格线
        </Text>
      </g>
    </g>
  )
}
