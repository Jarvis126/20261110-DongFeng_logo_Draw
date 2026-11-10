import { useId, type Ref, type SVGProps } from 'react'
import { ORIGINAL_OVERLAY } from '../geometry/spec'
import {
  AxesLayer,
  CellsLayer,
  CirclesLayer,
  DetailLayer,
  DimsLayer,
  GridLayer,
  GridOverLogo,
  InsetsLayer,
  LabelsLayer,
  LogoClip,
  LogoLayer,
  OriginalLayer,
  PointsLayer,
  RotationLayer,
} from './layers'
import type { DrawingOptions } from './options'
import { THEMES } from './theme'
import { CONSTRUCTION_VIEWBOX, safeId, viewBoxAttr, type ViewBox } from './viewbox'

interface LayersProps {
  options: DrawingOptions
  viewBox: ViewBox
  assetBase: string
  /** Reference width the stroke weights are tuned for; defaults to the viewBox width. */
  strokeBasis?: number
  /** Extra background beyond the view box, as a fraction of its width. */
  bleed?: number
}

function ConstructionLayers({ options, viewBox, assetBase, strokeBasis, bleed = 0 }: LayersProps) {
  const theme = THEMES[options.theme]
  const u = (strokeBasis ?? viewBox.w) / 1000
  const id = safeId(useId())
  const layer = { theme, u, options, viewBox }
  const pad = viewBox.w * bleed
  return (
    <>
      <defs>
        <LogoClip id={`${id}-logo`} />
      </defs>
      <rect x={viewBox.x - pad} y={viewBox.y - pad} width={viewBox.w + pad * 2} height={viewBox.h + pad * 2} fill={theme.background} />
      {options.grid && <GridLayer {...layer} />}
      {options.cells !== 'off' && <CellsLayer {...layer} />}
      <LogoLayer {...layer} />
      {options.grid && <GridOverLogo {...layer} clipId={`${id}-logo`} />}
      {options.insets !== 'off' && <InsetsLayer {...layer} />}
      {options.original && (
        <OriginalLayer {...layer} href={`${assetBase}${ORIGINAL_OVERLAY.href}`} overlay={ORIGINAL_OVERLAY} />
      )}
      {options.axes && <AxesLayer {...layer} />}
      {options.circles !== 'off' && <CirclesLayer {...layer} />}
      {options.rotation && <RotationLayer {...layer} />}
      {options.points && <PointsLayer {...layer} />}
      {(options.labels || options.axes) && <LabelsLayer {...layer} />}
      {options.dims && <DimsLayer {...layer} />}
      {options.detail && <DetailLayer {...layer} clipId={`${id}-detail`} />}
    </>
  )
}

interface ConstructionSvgProps extends Omit<SVGProps<SVGSVGElement>, 'viewBox' | 'ref'> {
  options: DrawingOptions
  viewBox?: ViewBox
  /** Prefix for the original artwork URL (Vite base URL in the app). */
  assetBase?: string
  svgRef?: Ref<SVGSVGElement>
  strokeBasis?: number
}

export function ConstructionSvg({
  options,
  viewBox = CONSTRUCTION_VIEWBOX,
  assetBase = '/',
  svgRef,
  strokeBasis,
  ...rest
}: ConstructionSvgProps) {
  return (
    <svg ref={svgRef} xmlns="http://www.w3.org/2000/svg" viewBox={viewBoxAttr(viewBox)} {...rest}>
      <ConstructionLayers options={options} viewBox={viewBox} assetBase={assetBase} strokeBasis={strokeBasis} bleed={0.01} />
    </svg>
  )
}

/**
 * The construction drawing placed inside a larger SVG as a transformed group.
 * It is not wrapped in a nested <svg> or an outer clip: resvg drops the detail callout's clip
 * inside either, and every layer already stays within the view box.
 */
export function ConstructionEmbed({
  options,
  x,
  y,
  size,
  viewBox = CONSTRUCTION_VIEWBOX,
}: {
  options: DrawingOptions
  x: number
  y: number
  size: number
  viewBox?: ViewBox
}) {
  const k = size / viewBox.w
  return (
    <g transform={`translate(${x} ${y}) scale(${k}) translate(${-viewBox.x} ${-viewBox.y})`}>
      <ConstructionLayers options={options} viewBox={viewBox} assetBase="/" />
    </g>
  )
}
