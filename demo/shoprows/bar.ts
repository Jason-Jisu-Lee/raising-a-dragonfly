import { TAB, UI } from '../../data/look/palette'
import { dot } from '../../ui/parts/dot'
import { text } from '../../ui/text/text'
import { end, END, face, fade, ink, NAME, type Layout } from './kit'
import { column } from './stack'

const TALL = 21, BAR = 59, W = 4 + 13 + 5 + Math.max(NAME, BAR) + 8 + END + 4, NEXT = '#f2c6d0'

export const bar: Layout = {
  name: 'Level bar',
  says: 'segmented level bar under the name, price at the right (Archero, Kingdom Rush)',
  draw: (g, f) => column(g, W, TALL, f, (s, x, y, st) => {
    const seg = Math.max(1, ((BAR + 1) / s.of | 0) - 1)
    face(g, x, y, W, TALL, st)
    g.globalAlpha = fade(s)
    s.art(g, x + 4 + (s.item ? 6 : s.w >> 1), y + 10)
    g.globalAlpha = 1
    if (s.item) text(g, s.name, x + 22, y + 11, ink(s, st))
    for (let i = 0; i < s.of; i++) {
      g.fillStyle = i < s.lv ? s.done ? UI.accent : TAB.Anatomy : i === s.lv && st && s.ok ? NEXT : UI.line
      g.fillRect(x + 22 + i * (seg + 1), y + 15, seg, 3)
    }
    end(g, s, x + W - 5, y + 14, st > 0)
    if (s.fresh) dot(g, x + W - 5, y + 2)
  }),
}
