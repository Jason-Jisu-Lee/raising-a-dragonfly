import { UI } from '../../data/look/palette'
import { dot } from '../../ui/parts/dot'
import { text } from '../../ui/text/text'
import { tinyWidth } from '../../ui/text/tiny'
import { wrap } from '../../ui/text/wrap'
import { art, face, ink, lv, mid, PAD, rank, type Layout } from './kit'
import { grid } from './stack'

const TW = 72, TH = 80

export const tiles: Layout = {
  name: 'Big tiles',
  says: 'two to a line: big icon on top, the name under it, the price at the bottom, the level in the corner',
  draw: (g, f) => grid(g, 2, TW, TH, 2, f, (s, x, y, st) => {
    const r = lv(s), lines = wrap(s.name, TW - 12), cx = x + TW / 2
    face(g, x, y, TW, TH, st)
    art(g, s, cx, y + 26)
    if (r) rank(g, r, x + TW - PAD - tinyWidth(r), y + PAD, UI.dim)
    lines.forEach((l, i) => text(g, l, cx, y + 55 + (i * 2 + 1 - lines.length) * 5, ink(s, st), 'c'))
    mid(g, s, cx, y + 73, st > 0)
    if (s.fresh) dot(g, x + TW - 5, y + 2)
  }),
}
