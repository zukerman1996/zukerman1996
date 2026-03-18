export interface Template {
  id: string
  name: string
  category: string
  cols: number
  rows: number
  size: string
  dpi: number
  gradient: string
  shape: 'rect' | 'round'
}

export interface Slot {
  id: number
  photoUrl: string | null
  zoom: number       // 1.0 – 4.0
  offsetX: number    // px offset from center
  offsetY: number    // px offset from center
  rotation: number   // 0 | 90 | 180 | 270
  text: string
  textColor: string
  textSize: number
  textPosition: 'top' | 'center' | 'bottom'
  brightness: number // 50–150, default 100
  contrast: number   // 50–150, default 100
}

export type CutGuide = 'scissors' | 'cutter' | 'none'
export type PrintSize = 'letter' | 'a4'
export type DPI = 300 | 150 | 72

export interface EditorSettings {
  printSize: PrintSize
  dpi: DPI
  cutGuide: CutGuide
  lineColor: string
  borderColor: string
  outerTrimLine: boolean
}
