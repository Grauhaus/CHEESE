import { Vector3 } from 'three'

export interface ParsedRow {
  position: Vector3
  imageFilename: string
}

export interface LineType {
  points: Vector3[]
  color: string
  label?: string
  labelPos?: Vector3
  lineWidth: number
}

export interface RawData {
  'NEW NUMBER': number
  UMAP1sim3STD: number
  UMAP2sim3STD: number
  UMAP3sim3STD: number
  LEVEL_1: string
  LEVEL_2: string
  LEVEL_3: string
  LEVEL_4: string
}

export interface LabelData {
  label: string
  color: string
  x: number
  y: number
  z: number
}

export type CategoryColumn = 'LEVEL_1' | 'LEVEL_2' | 'LEVEL_3' | 'LEVEL_4'
export type ConfigFileKey = CategoryColumn | 'OCTANTS' | 'LABELS' | 'OCTANT LABEL COLORS' | 'TEXT LABEL COLOR'

// Source: https://stackoverflow.com/a/44134328/12347371
const hslToHex = (h: number) => {
  const s = 100
  const l = 0.5
  const a = (s * Math.min(l, 1 - l)) / 100
  const f = (n: number) => {
    const k = (n + h / 30) % 12
    const color = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1)
    return Math.round(255 * color)
      .toString(16)
      .padStart(2, '0') // convert to Hex and prefix "0" if needed
  }
  return `#${f(0)}${f(8)}${f(4)}`
}

export function getRandomColor(currentColorIndex: number, colorsCount: number) {
  if (colorsCount < 1) colorsCount = 1
  const h = (currentColorIndex * (360 / colorsCount)) % 360
  return hslToHex(h)
}

export function truncateText(text: string, maxLength: number = 20) {
  if (text.length > maxLength) {
    return text.slice(0, maxLength) + '...'
  }
  return text
}
