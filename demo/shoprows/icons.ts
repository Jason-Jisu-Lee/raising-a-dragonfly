import { UI } from '../../data/look/palette'
import { dot } from '../../ui/parts/dot'
import { icon } from '../../ui/parts/icons'
import { box } from '../../ui/parts/panel'
import { tinyWidth } from '../../ui/text/tiny'
import { AH, AW } from './data'
import { fade, lv, PRESS, rank, type Layout } from './kit'
import { grid } from './stack'

const S = Math.max(23, AW + 6, AH + 6)

export const icons: Layout = {
  name: 'Icon grid',
  says: 'icons only, rank in the corner, the rest in the hover card (World of Warcraft talents)',
  draw: (g, f) => grid(g, 5, S, S, 2, f, (s, x, y, st) => {
    const r = lv(s), cx = x + (S >> 1), cy = y + (S >> 1)
    box(g, x, y, S, S, st ? UI.text : s.ok ? UI.gold : s.done ? UI.accent : UI.line, st > 1 ? PRESS : UI.panel)
    g.globalAlpha = fade(s)
    s.art(g, cx, cy)
    g.globalAlpha = 1
    if (s.lock) icon(g, 'lock', cx - 3, cy - 3, UI.dim, UI.panel)
    if (r) rank(g, r, x + S - 1 - tinyWidth(r), y + S - 4, s.done ? UI.accent : s.ok ? UI.gold : UI.dim)
    if (s.fresh) dot(g, x + S - 5, y + 2)
  }),
}
