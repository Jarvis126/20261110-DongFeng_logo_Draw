import type { ThemeName } from './theme'

export type Scope = 'off' | 'focus' | 'all'
export type LogoMode = 'color' | 'mono' | 'outline' | 'off'

export interface DrawingOptions {
  theme: ThemeName
  grid: boolean
  halfGrid: boolean
  axes: boolean
  cells: Scope
  insets: Scope
  circles: Scope
  points: boolean
  labels: boolean
  dims: boolean
  detail: boolean
  rotation: boolean
  logo: LogoMode
  logoScope: 'focus' | 'all'
  original: boolean
  originalOpacity: number
}

const BASE: DrawingOptions = {
  theme: 'light',
  grid: true,
  halfGrid: false,
  axes: true,
  cells: 'off',
  insets: 'off',
  circles: 'off',
  points: false,
  labels: false,
  dims: false,
  detail: false,
  rotation: false,
  logo: 'color',
  logoScope: 'all',
  original: false,
  originalOpacity: 0.5,
}

export type PresetId = 'grid' | 'circles' | 'dark'

export const PRESETS: Record<PresetId, { label: string; hint: string; options: DrawingOptions }> = {
  grid: {
    label: '网格法',
    hint: '60° 等边三角网格，所有直边都落在网格线上',
    options: { ...BASE, logo: 'mono' },
  },
  circles: {
    label: '正圆法',
    hint: '每一个圆角都是与网格线相切的正圆',
    options: {
      ...BASE,
      circles: 'all',
      points: true,
      labels: true,
      dims: true,
      detail: true,
    },
  },
  dark: {
    label: '暗色展示',
    hint: '深色底 + 白色辅助线的展示版本',
    options: {
      ...BASE,
      theme: 'dark',
      circles: 'all',
      points: true,
      labels: true,
    },
  },
}

export interface Step {
  title: string
  body: string
  options: DrawingOptions
}

export const STEPS: Step[] = [
  {
    title: '建立 60° 三角网格',
    body: '以 12x 为模数，画出 0°、60°、120° 三组等距平行线，三线交于中心点 O。',
    options: { ...BASE, logo: 'off' },
  },
  {
    title: '在网格上铺设单元',
    body: '一组单元 = 1 条 Z 形带（3 个菱形 + 2 个半三角）+ 2 片菱形叶，中心留出正六边形。',
    options: { ...BASE, logo: 'off', cells: 'focus' },
  },
  {
    title: '内收切出 1x 间隙',
    body: '带的每条边向内收 0.75x，叶向内收 0.25x，相邻两块之间留下恒定 1x 的白色间隙。',
    options: { ...BASE, logo: 'off', cells: 'focus', insets: 'focus', detail: true },
  },
  {
    title: '用正圆切出圆角',
    body: '外弯 φ18x、叶圆角 φ19x、内弯 φ5.5x 与叶尖 φ3.5x（同心），全部与网格线相切；60° 尖角保持锐利。',
    options: {
      ...BASE,
      logo: 'mono',
      logoScope: 'focus',
      circles: 'focus',
      points: true,
      labels: true,
    },
  },
  {
    title: '绕中心旋转阵列',
    body: '把这一组单元绕中心 O 旋转 120°、240° 复制，得到三重旋转对称的完整图形。',
    options: { ...BASE, logo: 'mono', circles: 'all', rotation: true },
  },
  {
    title: '上色完成',
    body: 'Z 形带使用主色 #2855FF，叶片使用辅色 #00BBFF。',
    options: { ...BASE, logo: 'color', axes: false },
  },
]

export function sameOptions(a: DrawingOptions, b: DrawingOptions) {
  return (Object.keys(a) as (keyof DrawingOptions)[]).every(
    (k) => k === 'original' || k === 'originalOpacity' || a[k] === b[k],
  )
}
