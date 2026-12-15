import { UI } from '../../data/look/palette'
import { text } from '../text/text'
import { swell, type Look } from './look'
import { pop } from './pop'

const WAIT = .5, UP = .9, DOWN = 1.1, DEEP = .85, wave = (t: number) => swell(t, UP, 0, DOWN)

export const breath: Look = (g, a, c, r, draw, s, got) => {
  pop(g, a, draw, s.box)
  g.globalAlpha = DEEP * Math.max(wave(a - WAIT), wave(a - WAIT - UP - DOWN), wave(r))
  text(g, s.name, s.x, s.y, UI.gold)
  g.globalAlpha = swell(c, .3, .2, .9)
  if (s.n > 1) text(g, `${got} / ${s.n}`, s.cx, s.cy, UI.text)
  g.globalAlpha = 1
}
