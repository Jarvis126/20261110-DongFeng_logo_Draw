import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import type { ReactElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { Resvg } from '@resvg/resvg-js'
import { BoardSvg } from '../src/drawing/BoardSvg'
import { ConstructionSvg } from '../src/drawing/ConstructionSvg'
import { LogoSvg } from '../src/drawing/LogoSvg'
import { PRESETS } from '../src/drawing/options'
import { StepsSheetSvg } from '../src/drawing/StepsSheetSvg'
import { BOARD_SIZE, STEPS_SHEET } from '../src/drawing/viewbox'

const root = join(import.meta.dirname, '..')
const outDir = join(root, 'exports')
mkdirSync(outDir, { recursive: true })

const markup = (node: ReactElement) => `<?xml version="1.0" encoding="UTF-8"?>\n${renderToStaticMarkup(node)}\n`

function write(name: string, node: ReactElement, pngWidth?: number) {
  const svg = markup(node)
  writeFileSync(join(outDir, `${name}.svg`), svg)
  if (pngWidth) {
    const png = new Resvg(svg, {
      fitTo: { mode: 'width', value: pngWidth },
      font: { loadSystemFonts: true, defaultFontFamily: 'Inter' },
    })
      .render()
      .asPng()
    writeFileSync(join(outDir, `${name}.png`), png)
  }
  console.log(`exports/${name}.svg${pngWidth ? ` + .png (${pngWidth}px)` : ''}`)
}

write('logo', <LogoSvg background="transparent" width={1024} height={1024} />, 2048)
write('logo-on-white', <LogoSvg background="light" width={1024} height={1024} />, 2048)
write('logo-on-dark', <LogoSvg background="dark" width={1024} height={1024} />, 2048)

for (const [id, preset] of Object.entries(PRESETS)) {
  write(`construction-${id}`, <ConstructionSvg options={preset.options} width={1200} height={1200} />, 2400)
}

write('board-light', <BoardSvg theme="light" width={BOARD_SIZE.width} height={BOARD_SIZE.height} />, BOARD_SIZE.width * 2)
write('board-dark', <BoardSvg theme="dark" width={BOARD_SIZE.width} height={BOARD_SIZE.height} />, BOARD_SIZE.width * 2)

write(
  'construction-steps',
  <StepsSheetSvg width={STEPS_SHEET.width} height={STEPS_SHEET.height} />,
  STEPS_SHEET.width,
)

writeFileSync(join(root, 'public', 'favicon.svg'), markup(<LogoSvg background="transparent" padding={1} />))
console.log('public/favicon.svg')
