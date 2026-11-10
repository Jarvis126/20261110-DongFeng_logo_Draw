import { Download, FileImage, FileCode2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

export type ExportTarget = 'view' | 'logo' | 'board' | 'steps'
export type ExportFormat = 'svg' | 'png'

interface ExportMenuProps {
  viewLabel: string
  busy: boolean
  onExport: (target: ExportTarget, format: ExportFormat) => void
}

const GROUPS: { target: ExportTarget; label: string }[] = [
  { target: 'view', label: '当前画面' },
  { target: 'board', label: '展示板（构建图 + 成品）' },
  { target: 'steps', label: '分步构建图（6 合 1）' },
  { target: 'logo', label: '纯净 Logo（透明底）' },
]

export function ExportMenu({ viewLabel, busy, onExport }: ExportMenuProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button size="sm" disabled={busy}>
          <Download data-icon="inline-start" />
          {busy ? '导出中…' : '导出'}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60">
        {GROUPS.map((g, i) => (
          <DropdownMenuGroup key={g.target}>
            {i > 0 && <DropdownMenuSeparator />}
            <DropdownMenuLabel className="text-xs">
              {g.target === 'view' ? `${g.label} · ${viewLabel}` : g.label}
            </DropdownMenuLabel>
            <DropdownMenuItem onSelect={() => onExport(g.target, 'svg')}>
              <FileCode2 />
              SVG 矢量
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={() => onExport(g.target, 'png')}>
              <FileImage />
              PNG 高清
            </DropdownMenuItem>
          </DropdownMenuGroup>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
