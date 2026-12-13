import { UI } from '../../data/look/palette'
import { dot } from '../../ui/parts/dot'
import { box } from '../../ui/parts/panel'
import { text } from '../../ui/text/text'
import { BUY, END, fade, ink, LIT, lv, mid, NAME, PRESS, type Layout } from './kit'
import { column } from './stack'

const TALL = 21, BW = END + 8, BH = 15, W = 4 + 13 + 5 + NAME + 6 + BW + 3

export const button: Layout = {
  name: 'Buy button',
  says: 'level under the name, the price is its own button that lights (The Tower)',
  draw: (g, f) => column(g, W, TALL, f, (s, x, y, st) => {
    const bx = x + W - 3 - BW, by = y + 3
    box(g, x, y, W, TALL, st ? UI.border : UI.line, UI.panel)
    g.globalAlpha = fade(s)
    s.art(g, x + 4 + (s.item ? 6 : s.w >> 1), y + 10)
    g.globalAlpha = 1
    if (s.item) text(g, s.name, x + 22, y + 9, ink(s, st)), text(g, lv(s), x + 22, y + 18, s.done ? UI.accent : UI.dim)
    if (!s.done) box(g, bx, by, BW, BH, s.ok ? st ? UI.text : UI.gold : UI.line, st > 1 ? PRESS : s.ok ? st ? LIT : BUY : UI.night)
    mid(g, s, bx + BW / 2, by + 11, false)
    if (s.fresh) dot(g, bx + BW - 3, by - 1)
  }),
}
