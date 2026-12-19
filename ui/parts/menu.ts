import type { Ctx } from '../../core/screen/canvas'
import { UI } from '../../data/look/palette'
import { hovered } from './hovered'
import { panel } from './panel'
import { text } from '../text/text'

export type Item = { label: string; run(): void }
export type Cell = [x: number, y: number, w: number, h: number]

export function picker(items: Item[], cells: () => Cell[], paint: (g: Ctx, sel: number) => void) {
  let sel = -1
  const at = (px: number, py: number) => cells().findIndex(([x, y, w, h]) => px >= x && px < x + w && py >= y && py < y + h)
  const light = (i: number) => (sel = hovered(i, sel)) >= 0
  const pick = (i: number) => {
    sel = -1
    items[i]?.run()
  }
  return {
    hover: (px: number, py: number) => light(at(px, py)),
    focus(i: number) {
      sel = i
    },
    click: (px: number, py: number) => pick(at(px, py)),
    key(k: string) {
      const d = k === 'ArrowDown' || k === 's' ? 1 : k === 'ArrowUp' || k === 'w' ? -1 : 0
      if (d) light(sel < 0 ? d > 0 ? 0 : items.length - 1 : (sel + d + items.length) % items.length)
      else if (k === 'Enter' || k === ' ') pick(sel)
      return !!d || k === 'Enter' || k === ' '
    },
    draw: (g: Ctx) => paint(g, sel),
  }
}

export function menu(items: Item[], x: number, bottom: number, w = 96, h = 22, pitch = 28) {
  const top = bottom - h - (items.length - 1) * pitch
  return {
    top,
    ...picker(items, () => items.map((_, i) => [x, top + i * pitch, w, h]), (g, sel) => items.forEach((it, i) => {
      const y = top + i * pitch
      panel(g, x, y, w, h, i === sel ? UI.accent : UI.border, UI.panel)
      text(g, it.label, x + w / 2, y + 15, i === sel ? UI.accent : UI.text, 'c')
    })),
  }
}
