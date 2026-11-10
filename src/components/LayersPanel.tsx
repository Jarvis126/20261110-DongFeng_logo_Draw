import type { ReactNode } from 'react'
import { Slider } from '@/components/ui/slider'
import { Switch } from '@/components/ui/switch'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import type { DrawingOptions, LogoMode, Scope } from '@/drawing/options'
import type { ThemeName } from '@/drawing/theme'

interface LayersPanelProps {
  options: DrawingOptions
  onChange: (patch: Partial<DrawingOptions>) => void
}

function Row({ id, label, hint, checked, onCheckedChange, children }: {
  id: string
  label: string
  hint?: string
  checked: boolean
  onCheckedChange: (value: boolean) => void
  children?: ReactNode
}) {
  return (
    <div className="py-1.5">
      <div className="flex items-center justify-between gap-3">
        <label htmlFor={id} className="min-w-0 cursor-pointer">
          <span className="block text-sm">{label}</span>
          {hint && <span className="block text-xs text-muted-foreground">{hint}</span>}
        </label>
        <Switch id={id} checked={checked} onCheckedChange={onCheckedChange} />
      </div>
      {children}
    </div>
  )
}

const LOGO_MODES: { value: LogoMode; label: string }[] = [
  { value: 'color', label: '彩色' },
  { value: 'mono', label: '灰度' },
  { value: 'outline', label: '线框' },
  { value: 'off', label: '隐藏' },
]

export function LayersPanel({ options, onChange }: LayersPanelProps) {
  const focus = options.logoScope === 'focus'
  const scopeOn = (value: boolean): Scope => (value ? (focus ? 'focus' : 'all') : 'off')
  const setFocus = (value: boolean) => {
    const to = (s: Scope): Scope => (s === 'off' ? 'off' : value ? 'focus' : 'all')
    onChange({
      logoScope: value ? 'focus' : 'all',
      cells: to(options.cells),
      insets: to(options.insets),
      circles: to(options.circles),
    })
  }
  return (
    <section aria-labelledby="layers-title" className="space-y-3">
      <div>
        <h2 id="layers-title" className="text-sm font-semibold">
          图层
        </h2>
        <p className="text-xs text-muted-foreground">自由组合辅助线，切换后可直接导出</p>
      </div>

      <div className="grid grid-cols-[auto_1fr] items-center gap-x-3 gap-y-2">
        <span className="text-xs text-muted-foreground">标志</span>
        <ToggleGroup
          type="single"
          variant="outline"
          size="sm"
          spacing={0}
          value={options.logo}
          onValueChange={(v) => v && onChange({ logo: v as LogoMode })}
          className="w-full"
        >
          {LOGO_MODES.map((m) => (
            <ToggleGroupItem key={m.value} value={m.value} className="flex-1">
              {m.label}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
        <span className="text-xs text-muted-foreground">底色</span>
        <ToggleGroup
          type="single"
          variant="outline"
          size="sm"
          spacing={0}
          value={options.theme}
          onValueChange={(v) => v && onChange({ theme: v as ThemeName })}
          className="w-full"
        >
          <ToggleGroupItem value="light" className="flex-1">
            浅色
          </ToggleGroupItem>
          <ToggleGroupItem value="dark" className="flex-1">
            深色
          </ToggleGroupItem>
        </ToggleGroup>
      </div>

      <div className="divide-y divide-border/60">
        <Row id="l-grid" label="三角网格" hint="0° / 60° / 120°，间距 12x" checked={options.grid} onCheckedChange={(v) => onChange({ grid: v })} />
        <Row id="l-half" label="半格中线" hint="带与叶的中心线" checked={options.halfGrid} onCheckedChange={(v) => onChange({ halfGrid: v })} />
        <Row id="l-axes" label="中心轴线" hint="中心点 O、外接圆与中心六边形" checked={options.axes} onCheckedChange={(v) => onChange({ axes: v })} />
        <Row id="l-cells" label="菱形单元" hint="18 个网格单元的铺设方式" checked={options.cells !== 'off'} onCheckedChange={(v) => onChange({ cells: scopeOn(v) })} />
        <Row id="l-insets" label="内收轮廓" hint="倒角前的尖角形状" checked={options.insets !== 'off'} onCheckedChange={(v) => onChange({ insets: scopeOn(v) })} />
        <Row id="l-circles" label="正圆辅助线" hint="每个圆角对应的完整正圆" checked={options.circles !== 'off'} onCheckedChange={(v) => onChange({ circles: scopeOn(v) })} />
        <Row id="l-points" label="圆心与切点" checked={options.points} onCheckedChange={(v) => onChange({ points: v })} />
        <Row id="l-labels" label="直径与角度标注" checked={options.labels} onCheckedChange={(v) => onChange({ labels: v })} />
        <Row id="l-dims" label="尺寸链" hint="网格 / 叶 / 间隙 / 带 的宽度" checked={options.dims} onCheckedChange={(v) => onChange({ dims: v })} />
        <Row id="l-detail" label="细节放大" hint="内弯处的间隙与同心圆" checked={options.detail} onCheckedChange={(v) => onChange({ detail: v })} />
        <Row id="l-rotation" label="旋转阵列" checked={options.rotation} onCheckedChange={(v) => onChange({ rotation: v })} />
        <Row id="l-focus" label="只突出第一组单元" hint="其余两组淡化显示" checked={focus} onCheckedChange={setFocus} />
        <Row
          id="l-original"
          label="与原稿对照"
          hint="叠加你的原图，红线为重建轮廓"
          checked={options.original}
          onCheckedChange={(v) => onChange({ original: v })}
        >
          {options.original && (
            <div className="mt-3 flex items-center gap-3">
              <span className="w-14 shrink-0 text-xs text-muted-foreground">不透明度</span>
              <Slider
                value={[options.originalOpacity]}
                min={0.1}
                max={1}
                step={0.05}
                onValueChange={([v]) => onChange({ originalOpacity: v })}
                aria-label="原稿不透明度"
              />
              <span className="w-9 shrink-0 text-right text-xs tabular-nums text-muted-foreground">
                {Math.round(options.originalOpacity * 100)}%
              </span>
            </div>
          )}
        </Row>
      </div>
    </section>
  )
}
