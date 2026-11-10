export type ThemeName = 'light' | 'dark'

export interface DrawingTheme {
  name: ThemeName
  background: string
  grid: string
  gridOverLogo: string
  axis: string
  cellStroke: string
  guide: string
  guideFaint: string
  point: string
  text: string
  textMuted: string
  halo: string
  dim: string
  accent: string
  mono: string
  monoGhost: string
  logoEdge: string | null
}

export const THEMES: Record<ThemeName, DrawingTheme> = {
  light: {
    name: 'light',
    background: '#FAFAF9',
    grid: '#D6D6D3',
    gridOverLogo: 'rgba(255,255,255,0.55)',
    axis: '#A8A8A3',
    cellStroke: '#9C9C97',
    guide: '#1C1C1A',
    guideFaint: 'rgba(28,28,26,0.22)',
    point: '#111110',
    text: '#1C1C1A',
    textMuted: '#6B6B66',
    halo: '#FAFAF9',
    dim: '#3F3F3B',
    accent: '#E5484D',
    mono: '#B9BAC0',
    monoGhost: '#E4E4E2',
    logoEdge: null,
  },
  dark: {
    name: 'dark',
    background: '#1A1A1B',
    grid: 'rgba(255,255,255,0.09)',
    gridOverLogo: 'rgba(255,255,255,0.16)',
    axis: 'rgba(255,255,255,0.22)',
    cellStroke: 'rgba(255,255,255,0.35)',
    guide: 'rgba(255,255,255,0.62)',
    guideFaint: 'rgba(255,255,255,0.16)',
    point: '#FFFFFF',
    text: 'rgba(255,255,255,0.86)',
    textMuted: 'rgba(255,255,255,0.5)',
    halo: '#1A1A1B',
    dim: 'rgba(255,255,255,0.7)',
    accent: '#FF6369',
    mono: '#4A4B52',
    monoGhost: '#2A2A2D',
    logoEdge: '#FFFFFF',
  },
}

export const FONT_STACK =
  "Inter, 'Geist Variable', 'Helvetica Neue', Helvetica, Arial, 'PingFang SC', 'Microsoft YaHei', 'Noto Sans SC', sans-serif"

