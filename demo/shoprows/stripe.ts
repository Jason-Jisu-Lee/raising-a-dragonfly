import { blend } from '../../core/screen/canvas'
import { TAB, UI } from '../../data/look/palette'
import { dot } from '../../ui/parts/dot'
import { text } from '../../ui/text/text'
import { BUY, END, face, fade, ink, LIT, mid, NAME, type Layout } from './kit'
import { column } from './stack'

const TALL = 17, CAP = END + 9, W = 7 + 13 + 5 + NAME + 7 + CAP, HUE = TAB.Anatomy, LOW = blend(HUE, UI.panel, .62)

export const stripe: Layout = {
  name: 'Deck list',
  says: 'category stripe that fills with the level, price boxed at the edge (Hearthstone deck list)',
  draw: (g, f) => column(g, W, TALL, f, (s, x, y, st) => {
    const cx = x + W - CAP, fill = s.item ? Math.round((TALL - 2) * s.lv / s.of) : 0
    face(g, x, y, W, TALL, st)
    g.fillStyle = s.item ? LOW : UI.line
    g.fillRect(x + 1, y + 1, 4, TALL - 2)
    g.fillStyle = s.done ? UI.accent : HUE
    g.fillRect(x + 1, y + TALL - 1 - fill, 4, fill)
    g.fillStyle = st ? UI.gold : UI.line
    g.fillRect(cx - 1, y + 1, 1, TALL - 2)
    g.fillStyle = s.ok ? st ? LIT : BUY : UI.night
    g.fillRect(cx, y + 1, CAP - 1, TALL - 2)
    g.globalAlpha = fade(s)
    s.art(g, x + 8 + (s.item ? 6 : s.w >> 1), y + 8)
    g.globalAlpha = 1
    if (s.item) text(g, s.name, x + 25, y + 12, ink(s, st))
    mid(g, s, cx + (CAP - 1) / 2, y + 12, st > 0)
    if (s.fresh) dot(g, cx - 6, y + 2)
  }),
}
