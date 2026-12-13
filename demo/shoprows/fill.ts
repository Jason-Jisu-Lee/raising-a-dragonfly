import { save } from '../../core/save/save'
import { UI } from '../../data/look/palette'
import { dot } from '../../ui/parts/dot'
import { box } from '../../ui/parts/panel'
import { text } from '../../ui/text/text'
import { tiny, tinyWidth } from '../../ui/text/tiny'
import { BUY, end, END, fade, ink, LIT, NAME, PRESS, type Layout } from './kit'
import { column } from './stack'

const TALL = 19, W = 4 + 13 + 6 + NAME + 8 + END + 4, SAVE = '#3a2b15'

export const fill: Layout = {
  name: 'Saving up',
  says: 'the row fills with lifeblood toward the price, count on the icon (AdVenture Capitalist)',
  draw: (g, f) => column(g, W, TALL, f, (s, x, y, st) => {
    const u = s.done || s.lock ? 0 : Math.min(1, save.blood / s.cost), n = String(s.lv), cx = x + 4 + (s.item ? 6 : s.w >> 1)
    box(g, x, y, W, TALL, st ? UI.text : s.ok ? UI.gold : UI.line, st > 1 ? PRESS : UI.panel)
    g.fillStyle = s.ok ? st ? LIT : BUY : SAVE
    if (st < 2) g.fillRect(x + 1, y + 1, Math.round((W - 2) * u), TALL - 2)
    g.globalAlpha = fade(s)
    s.art(g, cx, y + 9)
    g.globalAlpha = 1
    if (s.item && s.lv) tiny(g, n, cx + 7 - tinyWidth(n), y + 12, s.done ? UI.accent : UI.text)
    if (s.item) text(g, s.name, x + 23, y + 13, ink(s, st))
    end(g, s, x + W - 5, y + 13, st > 0)
    if (s.fresh) dot(g, x + W - 5, y + 2)
  }),
}
