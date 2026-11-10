import type { Ref, SVGProps } from 'react'
import { BAND_WIDTH, COLORS, GAP, LEAF_WIDTH, SPEC } from '../geometry/spec'
import { ConstructionEmbed } from './ConstructionSvg'
import { LogoShapes } from './LogoSvg'
import { PRESETS, type DrawingOptions } from './options'
import { FONT_STACK, THEMES, type ThemeName } from './theme'
import { BOARD_SIZE, logoViewBox } from './viewbox'

interface BoardSvgProps extends Omit<SVGProps<SVGSVGElement>, 'viewBox' | 'ref'> {
  theme: ThemeName
  svgRef?: Ref<SVGSVGElement>
}

const diameters = [
  SPEC.bandOuterRadius,
  SPEC.leafOuterRadius,
  SPEC.bandInnerRadius,
  SPEC.leafInnerRadius,
].map((r) => `φ${r * 2}x`)

export function BoardSvg({ theme: themeName, svgRef, ...rest }: BoardSvgProps) {
  const theme = THEMES[themeName]
  const { width, height } = BOARD_SIZE
  const construction: DrawingOptions = {
    ...PRESETS.circles.options,
    theme: themeName,
    logo: 'mono',
    dims: false,
    detail: false,
  }
  const text = (size: number, weight = 500, muted = false) => ({
    fontFamily: FONT_STACK,
    fontSize: size,
    fontWeight: weight,
    fill: muted ? theme.textMuted : theme.text,
  })
  const x0 = 1064
  const logoBox = logoViewBox(1)
  return (
    <svg ref={svgRef} xmlns="http://www.w3.org/2000/svg" viewBox={`0 0 ${width} ${height}`} {...rest}>
      <rect width={width} height={height} fill={theme.background} />
      <ConstructionEmbed options={construction} x={24} y={24} size={952} />
      <path d={`M1000 96V904`} stroke={theme.grid} strokeWidth={1} />

      <text x={x0} y={132} {...text(13, 600, true)} letterSpacing={2.4}>
        LOGO CONSTRUCTION
      </text>
      <text x={x0} y={168} {...text(26, 600)}>
        标志辅助线规范
      </text>
      <text x={x0} y={198} {...text(14, 400, true)}>
        60° 三角网格 · 正圆切割 · 三重旋转对称
      </text>

      <g transform={`translate(${x0 + 46} 252) scale(${380 / logoBox.w}) translate(${-logoBox.x} ${-logoBox.y})`}>
        <LogoShapes />
      </g>

      {[
        { color: COLORS.band, hex: COLORS.band, name: '主色 · Z 形带' },
        { color: COLORS.leaf, hex: COLORS.leaf, name: '辅色 · 叶片' },
      ].map((swatch, i) => (
        <g key={swatch.hex} transform={`translate(${x0 + i * 232} 706)`}>
          <rect width={40} height={40} rx={8} fill={swatch.color} />
          <text x={54} y={17} {...text(15, 600)}>
            {swatch.hex}
          </text>
          <text x={54} y={36} {...text(12.5, 400, true)}>
            {swatch.name}
          </text>
        </g>
      ))}

      <path d={`M${x0} 786H${x0 + 472}`} stroke={theme.grid} strokeWidth={1} />
      {[
        ['网格模数', `${SPEC.module}x`],
        ['带宽 / 叶宽', `${BAND_WIDTH}x / ${LEAF_WIDTH}x`],
        ['间隙', `${GAP}x`],
        ['圆角', diameters.join('  ')],
        ['尖角', '60° / 120°'],
      ].map(([k, v], i) => (
        <g key={k} transform={`translate(${x0} ${818 + i * 24})`}>
          <text {...text(13, 400, true)}>{k}</text>
          <text x={120} {...text(13, 600)}>
            {v}
          </text>
        </g>
      ))}
    </svg>
  )
}
