import { UI } from '../../data/look/palette'
import { dot } from '../../ui/parts/dot'
import { text } from '../../ui/text/text'
import { tinyWidth } from '../../ui/text/tiny'
import { end, END, face, fade, ink, lv, NAME, rank, type Layout } from './kit'
import { column } from './stack'

const TALL = 21, L = 5, W = L + 13 + 5 + NAME + 8 + END + 4

export const one: Layout = {
  name: 'One line',
  says: 'price at the right end of the name line, level under the icon (Stardew Valley shops)',
  draw: (g, f) => column(g, W, TALL, f, (s, x, y, st) => {
    const r = lv(s), cx = x + L + (s.item ? 6 : s.w >> 1)
    face(g, x, y, W, TALL, st)
    g.globalAlpha = fade(s)
    s.art(g, cx, r ? y + 8 : y + 10)
    g.globalAlpha = 1
    if (r) rank(g, r, cx - (tinyWidth(r) >> 1), y + 15, s.done ? UI.accent : UI.dim)
    if (s.item) text(g, s.name, x + L + 18, y + 14, ink(s, st))
    end(g, s, x + W - 5, y + 14, st > 0)
    if (s.fresh) dot(g, x + W - 5, y + 2)
  }),
}
