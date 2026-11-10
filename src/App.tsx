import { useCallback, useEffect, useState, type ReactElement } from 'react'
import { toast } from 'sonner'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { ExportMenu, type ExportFormat, type ExportTarget } from '@/components/ExportMenu'
import { LayersPanel } from '@/components/LayersPanel'
import { SpecPanel } from '@/components/SpecPanel'
import { Stage, type ViewMode } from '@/components/Stage'
import { StepsPanel } from '@/components/StepsPanel'
import { BoardSvg } from '@/drawing/BoardSvg'
import { ConstructionSvg } from '@/drawing/ConstructionSvg'
import { LogoSvg } from '@/drawing/LogoSvg'
import { StepsSheetSvg } from '@/drawing/StepsSheetSvg'
import { BOARD_SIZE, STEPS_SHEET, type LogoBackground } from '@/drawing/viewbox'
import { PRESETS, sameOptions, STEPS, type DrawingOptions, type PresetId } from '@/drawing/options'
import type { ThemeName } from '@/drawing/theme'

const PRESET_IDS = Object.keys(PRESETS) as PresetId[]

const VIEWS: { value: ViewMode; label: string }[] = [
  { value: 'construction', label: '构建图' },
  { value: 'board', label: '展示板' },
  { value: 'logo', label: '纯净 Logo' },
]

const LOGO_BACKGROUNDS: { value: LogoBackground; label: string }[] = [
  { value: 'light', label: '白底' },
  { value: 'dark', label: '深色' },
  { value: 'transparent', label: '透明' },
]

export default function App() {
  const [view, setView] = useState<ViewMode>('construction')
  const [options, setOptions] = useState<DrawingOptions>(PRESETS.circles.options)
  const [boardTheme, setBoardTheme] = useState<ThemeName>('light')
  const [logoBackground, setLogoBackground] = useState<LogoBackground>('light')
  const [playing, setPlaying] = useState(false)
  const [busy, setBusy] = useState(false)

  const activeStep = STEPS.findIndex((s) => sameOptions(s.options, options))
  const activePreset = PRESET_IDS.find((id) => sameOptions(PRESETS[id].options, options))

  const applyOptions = useCallback((next: DrawingOptions) => {
    setOptions((o) => ({ ...next, original: o.original, originalOpacity: o.originalOpacity }))
  }, [])

  const selectStep = useCallback(
    (i: number) => {
      setView('construction')
      applyOptions(STEPS[i].options)
    },
    [applyOptions],
  )

  const selectPreset = (id: PresetId) => {
    setPlaying(false)
    applyOptions(PRESETS[id].options)
  }

  const patchOptions = (patch: Partial<DrawingOptions>) => {
    setPlaying(false)
    setOptions((o) => ({ ...o, ...patch }))
  }

  const togglePlay = () => {
    if (playing) {
      setPlaying(false)
      return
    }
    if (activeStep < 0 || activeStep === STEPS.length - 1) selectStep(0)
    setView('construction')
    setPlaying(true)
  }

  useEffect(() => {
    if (!playing) return
    const timer = window.setInterval(() => {
      setOptions((o) => {
        const i = STEPS.findIndex((s) => sameOptions(s.options, o))
        const next = i < 0 || i >= STEPS.length - 1 ? 0 : i + 1
        return { ...STEPS[next].options, original: o.original, originalOpacity: o.originalOpacity }
      })
    }, 2600)
    return () => window.clearInterval(timer)
  }, [playing])

  useEffect(() => {
    if (view !== 'construction') return
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null
      if (el?.closest('input, textarea, [role="slider"], [role="menu"]')) return
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return
      e.preventDefault()
      setPlaying(false)
      const from = activeStep < 0 ? (e.key === 'ArrowRight' ? -1 : STEPS.length) : activeStep
      const next = Math.min(STEPS.length - 1, Math.max(0, from + (e.key === 'ArrowRight' ? 1 : -1)))
      selectStep(next)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [view, activeStep, selectStep])

  const viewSuffix =
    view === 'construction'
      ? activePreset ?? (activeStep >= 0 ? `step-${activeStep + 1}` : 'custom')
      : view === 'board'
        ? boardTheme
        : logoBackground

  const buildExport = (target: ExportTarget): { node: ReactElement; width: number; height: number; name: string } => {
    const square = (node: ReactElement, name: string, size = 2400) => ({ node, width: size, height: size, name })
    const board = (theme: ThemeName) => ({
      node: <BoardSvg theme={theme} width={BOARD_SIZE.width * 2} height={BOARD_SIZE.height * 2} />,
      width: BOARD_SIZE.width * 2,
      height: BOARD_SIZE.height * 2,
      name: `logo-board-${theme}`,
    })
    if (target === 'logo') return square(<LogoSvg background="transparent" width={2048} height={2048} />, 'logo', 2048)
    if (target === 'steps') {
      const { width, height } = STEPS_SHEET
      return {
        node: <StepsSheetSvg width={width} height={height} />,
        width: width * 2,
        height: height * 2,
        name: 'logo-construction-steps',
      }
    }
    if (target === 'board') return board(view === 'board' ? boardTheme : options.theme)
    if (view === 'board') return board(boardTheme)
    if (view === 'logo')
      return square(<LogoSvg background={logoBackground} width={2048} height={2048} />, `logo-${logoBackground}`, 2048)
    return square(
      <ConstructionSvg options={{ ...options, original: false }} width={2400} height={2400} />,
      `logo-construction-${viewSuffix}`,
    )
  }

  const handleExport = async (target: ExportTarget, format: ExportFormat) => {
    setBusy(true)
    try {
      const { node, width, height, name } = buildExport(target)
      const { downloadPng, downloadSvg, toSvgMarkup } = await import('@/lib/export')
      const markup = toSvgMarkup(node)
      if (format === 'svg') downloadSvg(markup, `${name}.svg`)
      else await downloadPng(markup, `${name}.png`, width, height)
      toast.success(`已导出 ${name}.${format}`)
    } catch (err) {
      toast.error('导出失败', { description: err instanceof Error ? err.message : String(err) })
    } finally {
      setBusy(false)
    }
  }

  const toolbar =
    view === 'construction' ? (
      <div className="flex flex-wrap items-center gap-2">
        <ToggleGroup
          type="single"
          size="sm"
          variant="outline"
          spacing={0}
          value={activePreset ?? ''}
          onValueChange={(v) => v && selectPreset(v as PresetId)}
          aria-label="预设"
        >
          {PRESET_IDS.map((id) => (
            <ToggleGroupItem key={id} value={id} className="px-3">
              {PRESETS[id].label}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
        {!activePreset && (
          <Badge variant="secondary" className="font-normal">
            {activeStep >= 0 ? `步骤 ${activeStep + 1}` : '自定义'}
          </Badge>
        )}
      </div>
    ) : view === 'board' ? (
      <ToggleGroup
        type="single"
        size="sm"
        variant="outline"
        spacing={0}
        value={boardTheme}
        onValueChange={(v) => v && setBoardTheme(v as ThemeName)}
        aria-label="展示板配色"
      >
        <ToggleGroupItem value="light" className="px-3">
          浅色
        </ToggleGroupItem>
        <ToggleGroupItem value="dark" className="px-3">
          深色
        </ToggleGroupItem>
      </ToggleGroup>
    ) : (
      <ToggleGroup
        type="single"
        size="sm"
        variant="outline"
        spacing={0}
        value={logoBackground}
        onValueChange={(v) => v && setLogoBackground(v as LogoBackground)}
        aria-label="背景"
      >
        {LOGO_BACKGROUNDS.map((b) => (
          <ToggleGroupItem key={b.value} value={b.value} className="px-3">
            {b.label}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    )

  const caption =
    view === 'construction'
      ? activeStep >= 0
        ? { eyebrow: `步骤 ${activeStep + 1} / ${STEPS.length}`, title: STEPS[activeStep].title, body: STEPS[activeStep].body }
        : activePreset
          ? { eyebrow: '预设', title: PRESETS[activePreset].label, body: PRESETS[activePreset].hint }
          : { eyebrow: '自定义', title: '自定义图层组合', body: '在「图层」里自由开关各类辅助线，导出时按当前组合输出。' }
      : view === 'board'
        ? {
            eyebrow: '展示板',
            title: '构建图 + 成品',
            body: '左侧是网格与正圆的构建过程，右侧是成品标志、色值和规格，可直接用于提案或品牌手册。',
          }
        : {
            eyebrow: '成品',
            title: '重建后的标志',
            body: '9 条闭合路径（3 条 Z 形带 + 6 片叶），只由网格直线和正圆弧组成，可无损缩放到任意尺寸。',
          }

  const viewLabel = VIEWS.find((v) => v.value === view)!.label

  return (
    <div className="min-h-dvh bg-muted/50">
      <header className="sticky top-0 z-20 border-b bg-background/90 backdrop-blur">
        <div className="mx-auto flex max-w-[1680px] flex-wrap items-center gap-x-4 gap-y-2 px-4 py-2.5">
          <div className="flex min-w-0 flex-1 items-center gap-2.5">
            <LogoSvg className="size-8 shrink-0" padding={1.5} aria-hidden="true" />
            <div className="min-w-0">
              <h1 className="truncate text-sm leading-5 font-semibold">Logo 辅助线构建</h1>
              <p className="truncate text-xs text-muted-foreground">60° 三角网格 · 正圆切割 · 12x 模数</p>
            </div>
          </div>
          <ToggleGroup
            type="single"
            size="sm"
            variant="outline"
            spacing={0}
            value={view}
            onValueChange={(v) => {
              if (!v) return
              setPlaying(false)
              setView(v as ViewMode)
            }}
            aria-label="视图"
            className="order-last w-full sm:order-none sm:w-auto"
          >
            {VIEWS.map((v) => (
              <ToggleGroupItem key={v.value} value={v.value} className="flex-1 px-3 sm:flex-none">
                {v.label}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
          <ExportMenu viewLabel={viewLabel} busy={busy} onExport={handleExport} />
        </div>
      </header>

      <main className="mx-auto grid max-w-[1680px] gap-4 p-3 sm:p-4 lg:h-[calc(100dvh-57px)] lg:grid-cols-[minmax(0,1fr)_minmax(340px,384px)]">
        <Stage
          view={view}
          options={options}
          boardTheme={boardTheme}
          logoBackground={logoBackground}
          toolbar={toolbar}
          caption={caption}
        />
        <aside className="min-h-0 space-y-5 rounded-2xl border bg-card p-4 shadow-xs lg:overflow-y-auto">
          {view === 'construction' && (
            <>
              <StepsPanel active={activeStep} playing={playing} onSelect={(i) => { setPlaying(false); selectStep(i) }} onTogglePlay={togglePlay} />
              <Separator />
              <LayersPanel options={options} onChange={patchOptions} />
              <Separator />
            </>
          )}
          <SpecPanel />
        </aside>
      </main>
    </div>
  )
}
