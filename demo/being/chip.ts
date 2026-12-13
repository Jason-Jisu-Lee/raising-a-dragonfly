import { clamp } from '../../core/math/clamp'
import type { Ctx } from '../../core/screen/canvas'
import { UI } from '../../data/look/palette'
import { W } from '../../data/look/screen'
import { panel } from '../../ui/parts/panel'
import { text, width } from '../../ui/text/text'
import { AT, left, SAY } from './words'

const W0 = width(SAY.chip) + 14 | 1, H0 = 30, X0 = W - W0 >> 1

export function chip(g: Ctx, t: number) {
  const u = t - AT.warn, rest = AT.come - t, k = 1 - clamp(u / AT.slide), y = Math.round(4 - (H0 + 4) * k * k)
  if (u < 0 || rest <= 0) return
  panel(g, X0, y, W0, H0, UI.foe, UI.panel)
  text(g, SAY.chip, W / 2, y + 12, UI.foe, 'c')
  text(g, left(t), W / 2, y + 23, rest < 10 && rest % 1 < .5 ? UI.foe : UI.text, 'c')
}
