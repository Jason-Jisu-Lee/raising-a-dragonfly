import { clamp } from '../../core/math/clamp'
import type { Ctx } from '../../core/screen/canvas'
import { UNKNOWN as U } from '../../data/game/unknown'
import { UI } from '../../data/look/palette'
import { panel } from '../parts/panel'
import { text, width } from '../text/text'

const W0 = width(U.side) + 15, H0 = 20, Y0 = 84

export function side(g: Ctx, u: number) {
  const k = 1 - clamp(Math.min(u / U.slide, (U.stay - u) / U.slide)), x = Math.round(8 - (W0 + 8) * k * k)
  if (u < 0 || k >= 1) return
  panel(g, x, Y0, W0, H0, UI.line, UI.panel)
  g.fillStyle = UI.foe
  g.fillRect(x + 3, Y0 + 3, 2, H0 - 6)
  text(g, U.side, x + 9, Y0 + 13, UI.foe)
}
