import { BAND_WIDTH, COLORS, EDGE, FIDELITY, GAP, LEAF_WIDTH, SPEC } from '@/geometry/spec'

const rows: { label: string; value: string; note?: string }[] = [
  { label: '网格模数', value: `${SPEC.module}x`, note: '相邻平行网格线的距离' },
  { label: '三角边长', value: `${EDGE.toFixed(2)}x`, note: '= 24x ÷ √3' },
  { label: '带宽', value: `${BAND_WIDTH}x`, note: `12x − 2 × ${SPEC.bandInset}x` },
  { label: '叶宽', value: `${LEAF_WIDTH}x`, note: `12x − 2 × ${SPEC.leafInset}x` },
  { label: '间隙', value: `${GAP}x`, note: `${SPEC.bandInset}x + ${SPEC.leafInset}x，处处等宽` },
  { label: '外弯圆角', value: `φ${SPEC.bandOuterRadius * 2}x`, note: `R ${SPEC.bandOuterRadius}x` },
  { label: '叶圆角', value: `φ${SPEC.leafOuterRadius * 2}x`, note: `R ${SPEC.leafOuterRadius}x` },
  { label: '内弯圆角', value: `φ${SPEC.bandInnerRadius * 2}x`, note: `R ${SPEC.bandInnerRadius}x` },
  { label: '叶尖圆角', value: `φ${SPEC.leafInnerRadius * 2}x`, note: '与内弯同心' },
  { label: '尖角', value: '60° / 120°', note: '保持锐利，不倒角' },
]

export function SpecPanel() {
  return (
    <section aria-labelledby="spec-title" className="space-y-3">
      <div>
        <h2 id="spec-title" className="text-sm font-semibold">
          规格参数
        </h2>
        <p className="text-xs text-muted-foreground">所有尺寸以单位 x 表示，可等比缩放到任意尺寸</p>
      </div>
      <dl className="divide-y divide-border/60 text-sm">
        {rows.map((r) => (
          <div key={r.label} className="flex items-baseline justify-between gap-3 py-1.5">
            <dt className="text-muted-foreground">{r.label}</dt>
            <dd className="text-right">
              <span className="font-medium tabular-nums">{r.value}</span>
              {r.note && <span className="ml-2 text-xs text-muted-foreground">{r.note}</span>}
            </dd>
          </div>
        ))}
      </dl>
      <div className="grid grid-cols-2 gap-2">
        {[
          { hex: COLORS.band, name: '主色 · Z 形带' },
          { hex: COLORS.leaf, name: '辅色 · 叶片' },
        ].map((c) => (
          <div key={c.hex} className="flex items-center gap-2 rounded-lg border p-2">
            <span className="size-7 shrink-0 rounded-md" style={{ background: c.hex }} />
            <span className="min-w-0">
              <span className="block font-mono text-xs font-medium">{c.hex}</span>
              <span className="block text-xs text-muted-foreground">{c.name}</span>
            </span>
          </div>
        ))}
      </div>
      <p className="rounded-lg bg-muted/70 p-3 text-xs leading-5 text-muted-foreground">
        参数由原稿（1674px PNG）逐像素拟合得出：1x ≈ {FIDELITY.pxPerUnit}px，每组单元与原稿轮廓的平均偏差小于{' '}
        {FIDELITY.meanDeviationPx}px。原稿左下那组单元相对另外两组约有 {FIDELITY.unitTiltDeg}° 的旋转误差，重建版本统一为严格的 120°
        旋转对称。
      </p>
    </section>
  )
}
