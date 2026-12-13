import { clamp } from '../../core/math/clamp'
import type { Ctx } from '../../core/screen/canvas'
import { UI } from '../../data/look/palette'
import { panel } from '../../ui/parts/panel'
import { text, width } from '../../ui/text/text'
import { AT, left, SAY } from './words'

const W0 = width(SAY.side) + 15, H0 = 34, Y0 = 84

export function side(g: Ctx, t: number) {
  const u = t - AT.warn, k = 1 - clamp(Math.min(u / AT.slide, (AT.stay - u) / AT.slide)), x = Math.round(8 - (W0 + 8) * k * k)
  if (u < 0 || k >= 1) return
  panel(g, x, Y0, W0, H0, UI.line, UI.panel)
  g.fillStyle = UI.foe
  g.fillRect(x + 3, Y0 + 3, 2, H0 - 6)
  text(g, SAY.side, x + 9, Y0 + 13, UI.foe)
  text(g, left(t), x + 9, Y0 + 25, UI.text)
}
