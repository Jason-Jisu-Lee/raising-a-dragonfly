import { UI } from '../../../data/look/palette'
import { picker, type Item } from '../../parts/menu'
import { text } from '../../text/text'

const WIDE = 72, ROW = 16, PAD = 4

export function slab(items: Item[]) {
  const h = items.length * ROW + PAD * 2
  return {
    w: WIDE,
    h,
    ...picker(items, () => items.map((_, i) => [0, PAD + i * ROW, WIDE, ROW]), (g, sel) => {
      g.fillStyle = UI.night
      g.fillRect(1, 0, WIDE - 2, h)
      g.fillRect(0, 1, 1, h - 2)
      g.fillRect(WIDE - 1, 1, 1, h - 2)
      items.forEach((it, i) => {
        const y = PAD + i * ROW
        if (i === sel) {
          g.fillStyle = UI.text
          g.fillRect(3, y + 1, WIDE - 6, ROW - 2)
        }
        text(g, it.label, 9, y + 12, i === sel ? UI.panel : UI.text)
      })
    }),
  }
}
