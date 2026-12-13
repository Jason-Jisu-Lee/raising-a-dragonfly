import { UI } from '../../data/look/palette'
import { dot } from '../../ui/parts/dot'
import { box } from '../../ui/parts/panel'
import { text } from '../../ui/text/text'
import { tinyWidth } from '../../ui/text/tiny'
import { wrap } from '../../ui/text/wrap'
import { BUY, face, fade, ink, LIT, lv, mid, rank, type Layout } from './kit'
import { grid } from './stack'

const TW = 74, TH = 45, SH = 12

export const tiles: Layout = {
  name: 'Tiles',
  says: 'two to a line, price as a button along the bottom (Vampire Survivors power ups)',
  draw: (g, f) => grid(g, 2, TW, TH, 2, f, (s, x, y, st) => {
    const r = lv(s), sy = y + TH - SH - 2, buy = s.ok
    face(g, x, y, TW, TH, st)
    g.globalAlpha = fade(s)
    s.art(g, s.item ? x + 9 : x + (TW >> 1), s.item ? y + 9 : y + (TH - SH - 2 >> 1))
    g.globalAlpha = 1
    if (r) rank(g, r, x + TW - 4 - tinyWidth(r), sy - 7, s.done ? UI.accent : UI.dim)
    if (s.item) wrap(s.name, TW - 23).forEach((l, i) => text(g, l, x + 20, y + 10 + i * 9, ink(s, st)))
    box(g, x + 2, sy, TW - 4, SH, buy ? UI.gold : s.done ? UI.accent : UI.line, buy ? st ? LIT : BUY : UI.night)
    mid(g, s, x + (TW >> 1), sy + 9, st > 0)
    if (s.fresh) dot(g, x + TW - 5, y + 2)
  }),
}
