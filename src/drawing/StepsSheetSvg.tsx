import type { SVGProps } from 'react'
import { ConstructionEmbed } from './ConstructionSvg'
import { STEPS } from './options'
import { FONT_STACK, THEMES } from './theme'
import { STEPS_SHEET } from './viewbox'

const { cell: CELL, gap: GAP, label: LABEL, cols: COLS } = STEPS_SHEET

export function StepsSheetSvg(props: Omit<SVGProps<SVGSVGElement>, 'viewBox'>) {
  const theme = THEMES.light
  const { width, height } = STEPS_SHEET
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox={`0 0 ${width} ${height}`} {...props}>
      <rect width={width} height={height} fill="#F1F1EF" />
      {STEPS.map((step, i) => {
        const x = GAP + (i % COLS) * (CELL + GAP)
        const y = GAP + Math.floor(i / COLS) * (CELL + LABEL + GAP)
        return (
          <g key={step.title}>
            <rect x={x} y={y} width={CELL} height={CELL + LABEL} rx={14} fill={theme.background} />
            <ConstructionEmbed options={step.options} x={x} y={y} size={CELL} />
            <rect x={x} y={y + CELL} width={CELL} height={LABEL} fill="#FFFFFF" />
            <circle cx={x + 34} cy={y + CELL + 43} r={15} fill="#2855FF" />
            <text
              x={x + 34}
              y={y + CELL + 48.5}
              textAnchor="middle"
              fontFamily={FONT_STACK}
              fontSize={15}
              fontWeight={700}
              fill="#FFFFFF"
            >
              {i + 1}
            </text>
            <text x={x + 62} y={y + CELL + 49} fontFamily={FONT_STACK} fontSize={19} fontWeight={600} fill={theme.text}>
              {step.title}
            </text>
          </g>
        )
      })}
    </svg>
  )
}
