import type { Ctx } from '../../core/screen/canvas'
import { UI } from '../../data/look/palette'
import { width } from '../text/text'
import { HI, swell, tally, type Look } from './look'
import { pop } from './pop'

const BOB = .6

function shape(g: Ctx, x: number, y: number) {
  for (let i = 0; i < 4; i++) g.fillRect(x + i, y - i, 1, 2 * i + 1)
  g.fillRect(x + 4, y - 1, 5, 3)
}

function point(g: Ctx, x: number, y: number, t: number, k: number) {
  if (!k) return
  const at = x + Math.round((1 - Math.cos(t / BOB * Math.PI * 2)) * 1.5)
  g.globalAlpha = k
  g.fillStyle = UI.panel
  for (let i = 0; i < 9; i++) shape(g, at + i % 3 - 1, y + (i / 3 | 0) - 1)
  g.fillStyle = HI
  shape(g, at, y)
  g.globalAlpha = 1
}

export const arrow: Look = (g, a, c, r, draw, s, got) => {
  pop(g, a, draw, s.box)
  point(g, s.x + width(s.name) + 5, s.y - 4, r >= 0 ? r : a, Math.max(swell(a - .3, .2, 3, .4), swell(r, .2, 1.8, .4)))
  if (s.n > 1) point(g, s.cx + width(tally(s, got)) + 5, s.cy - 4, c, swell(c, .15, 1.2, .3))
}
