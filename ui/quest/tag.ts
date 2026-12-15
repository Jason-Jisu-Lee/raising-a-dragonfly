import { UI } from '../../data/look/palette'
import { box } from '../parts/panel'
import { text, width } from '../text/text'
import { HI, swell, tally, tint, type Look } from './look'
import { pop } from './pop'

const NEW = 'New'

export const tag: Look = (g, a, c, _r, draw, s, got) => {
  pop(g, a, draw, s.box)
  const k = swell(a - .3, .2, 6, .5), x = s.x + width(s.name) + 5
  if (s.n > 1) tint(g, tally(s, got), s.cx, s.cy, swell(c, .15, .8, .8))
  if (!k) return
  g.globalAlpha = k
  box(g, x - 1, s.y - 10, width(NEW) + 6, 13, UI.panel, HI)
  text(g, NEW, x + 2, s.y, UI.panel)
  g.globalAlpha = 1
}
