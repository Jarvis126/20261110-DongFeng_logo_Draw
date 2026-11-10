import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { STEPS } from '@/drawing/options'
import { cn } from '@/lib/utils'

interface StepsPanelProps {
  active: number
  playing: boolean
  onSelect: (index: number) => void
  onTogglePlay: () => void
}

export function StepsPanel({ active, playing, onSelect, onTogglePlay }: StepsPanelProps) {
  return (
    <section aria-labelledby="steps-title" className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 id="steps-title" className="text-sm font-semibold">
            分步构建
          </h2>
          <p className="text-xs text-muted-foreground">从网格到成品，6 步画出这个标志</p>
        </div>
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="上一步"
            disabled={active <= 0}
            onClick={() => onSelect(Math.max(0, active - 1))}
          >
            <ChevronLeft />
          </Button>
          <Button variant="outline" size="sm" onClick={onTogglePlay} aria-pressed={playing}>
            {playing ? <Pause data-icon="inline-start" /> : <Play data-icon="inline-start" />}
            {playing ? '暂停' : '演示'}
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="下一步"
            disabled={active >= STEPS.length - 1}
            onClick={() => onSelect(Math.min(STEPS.length - 1, active + 1))}
          >
            <ChevronRight />
          </Button>
        </div>
      </div>
      <ol className="relative space-y-1">
        {STEPS.map((step, i) => {
          const current = i === active
          const done = active >= 0 && i < active
          return (
            <li key={step.title}>
              <button
                type="button"
                onClick={() => onSelect(i)}
                aria-current={current ? 'step' : undefined}
                className={cn(
                  'group flex w-full gap-3 rounded-lg px-2 py-2 text-left transition-colors',
                  current ? 'bg-brand/8 ring-1 ring-brand/25' : 'hover:bg-muted',
                )}
              >
                <span
                  className={cn(
                    'mt-px flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold tabular-nums transition-colors',
                    current
                      ? 'bg-brand text-white'
                      : done
                        ? 'bg-brand/15 text-brand'
                        : 'bg-muted text-muted-foreground group-hover:bg-background',
                  )}
                >
                  {i + 1}
                </span>
                <span className="min-w-0 flex-1">
                  <span className={cn('block text-sm leading-6', current ? 'font-semibold' : 'font-medium')}>
                    {step.title}
                  </span>
                  {current && <span className="mt-0.5 block text-xs leading-5 text-muted-foreground">{step.body}</span>}
                </span>
              </button>
            </li>
          )
        })}
      </ol>
    </section>
  )
}
