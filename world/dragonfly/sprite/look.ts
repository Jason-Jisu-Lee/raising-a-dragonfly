import { rgb } from '../../../core/screen/canvas'
import { COLORS, WING, type Color } from '../../../data/dragonfly/colors'

const tint = (hex: string, k: number) => '#' + rgb(hex).map(v => Math.round(k > 1 ? v + (255 - v) * (k - 1) : v * k).toString(16).padStart(2, '0')).join('')

export const mode = () => (globalThis as { bodymode?: number }).bodymode ?? 0

export function look(color: Color) {
  const base = COLORS[color], dark = tint(base, .42), mid = tint(base, .76), hi = tint(base, 1.3), m = mode()
  const full = {
    fill: WING.fill, vein: WING.vein, abd: base, abdDk: dark, tip: tint(base, .28), thorax: mid, thoraxHi: hi,
    thoraxDk: tint(base, .44), head: tint(base, .68), eye: tint(base, .36), side: hi,
  }
  if (m < 2) return full
  const flat = { ...full, eye: dark, tip: dark, side: base, head: mid, thoraxHi: mid, thoraxDk: mid }
  return m < 3 ? flat : { ...flat, head: base, thorax: base, thoraxHi: base, thoraxDk: base, abdDk: base }
}

export type Look = ReturnType<typeof look>
