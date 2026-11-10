import type { Ref, SVGProps } from 'react'
import { SHAPES } from '../geometry/shapes'
import { COLORS } from '../geometry/spec'
import { LOGO_BACKGROUNDS, logoViewBox, viewBoxAttr, type LogoBackground, type ViewBox } from './viewbox'

interface LogoSvgProps extends Omit<SVGProps<SVGSVGElement>, 'viewBox' | 'ref'> {
  background?: LogoBackground
  padding?: number
  viewBox?: ViewBox
  svgRef?: Ref<SVGSVGElement>
}

export function LogoSvg({ background = 'transparent', padding = 4, viewBox, svgRef, ...rest }: LogoSvgProps) {
  const vb = viewBox ?? logoViewBox(padding)
  const fill = LOGO_BACKGROUNDS[background]
  return (
    <svg ref={svgRef} xmlns="http://www.w3.org/2000/svg" viewBox={viewBoxAttr(vb)} {...rest}>
      {fill && <rect x={vb.x - 200} y={vb.y - 200} width={vb.w + 400} height={vb.h + 400} fill={fill} />}
      <LogoShapes />
    </svg>
  )
}

export function LogoShapes() {
  return (
    <g>
      {SHAPES.map((shape) => (
        <path key={shape.id} d={shape.d} fill={shape.type === 'band' ? COLORS.band : COLORS.leaf} />
      ))}
    </g>
  )
}
