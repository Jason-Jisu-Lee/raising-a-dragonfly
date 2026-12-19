import type { Ctx } from '../../../core/screen/canvas'
import { UI } from '../../../data/look/palette'
import { picker, type Item } from '../../parts/menu'
import { text, width } from '../../text/text'
import { EDGE, wide } from './ink'

const PITCH = 16, PAD = 12

function tip(g: Ctx, x: number, y: number, col: string) {
  g.fillStyle = col
  for (let j = 0; j < 4; j++) g.fillRect(x + j, y + j, 1, 7 - 2 * j)
}

export function arrow(items: Item[]) {
  return {
    get w() {
      return wide(items) + PAD + 2
    },
    h: items.length * PITCH,
    ...picker(items, () => items.map((_, i) => [0, i * PITCH, 999, PITCH]), (g, sel) => items.forEach((it, i) => {
      const x = wide(items) + PAD, y = i * PITCH + 11, ax = x - width(it.label) - 9
      text(g, it.label, x, y, i === sel ? UI.gold : UI.text, 'r', EDGE)
      if (i !== sel) return
      for (let n = 0; n < 9; n++) tip(g, ax + n % 3 - 1, y - 8 + (n / 3 | 0), EDGE)
      tip(g, ax, y - 7, UI.gold)
    })),
  }
}
