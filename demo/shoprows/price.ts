import { UI } from '../../data/look/palette'
import { dot } from '../../ui/parts/dot'
import { box } from '../../ui/parts/panel'
import { text } from '../../ui/text/text'
import { wrap } from '../../ui/text/wrap'
import { art, BUY, face, ink, LIT, lv, mid, PAD, TX, type Layout } from './kit'
import { column } from './stack'

const TALL = 44, NW = 60, BW = 39, W = TX + NW + 5 + BW + 3

export const price: Layout = {
  name: 'Price column',
  says: 'big icon and the name at the left, the price and the level in their own button at the right',
  draw: (g, f) => column(g, W, TALL, f, (s, x, y, st) => {
    const r = s.done || s.lock ? '' : lv(s), lines = wrap(s.name, NW), bx = x + W - 3 - BW, cx = bx + BW / 2
    face(g, x, y, W, TALL, st)
    art(g, s, x + PAD + 13, y + 22)
    lines.forEach((l, i) => text(g, l, x + TX, y + 26 + (i * 2 + 1 - lines.length) * 5, ink(s, st)))
    box(g, bx, y + 3, BW, TALL - 6, s.ok ? UI.gold : UI.line, s.ok ? st ? LIT : BUY : UI.night)
    mid(g, s, cx, y + (r ? 20 : 26), st > 0)
    text(g, r, cx, y + 32, UI.dim, 'c')
    if (s.fresh) dot(g, bx + BW - 3, y + 2)
  }),
}
