import { UI } from '../../data/look/palette'
import { pearl } from '../parts/icons'
import { text } from '../text/text'
import { swell, type Look } from './look'
import { pop } from './pop'

const WAIT = .5, UP = .9, STAY = .4, DOWN = 1.1, wave = (t: number) => swell(t, UP, STAY, DOWN)

export const glow: Look = (g, a, c, r, draw, s) => {
  pop(g, a, draw, s.box)
  g.globalAlpha = Math.max(swell(c, .3, STAY, .9), wave(a - WAIT), wave(a - WAIT - UP - STAY - DOWN), wave(r))
  text(g, s.pay, s.px, s.py, UI.text)
  if (s.px > s.x) pearl(g, s.x + 3, s.py - 4)
  g.globalAlpha = 1
}
