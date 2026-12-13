import type { Ctx } from '../../core/screen/canvas'
import { SPOT } from '../../data/game/hints'
import { UI } from '../../data/look/palette'
import { FIVE } from './row'

export const [SX, SY] = FIVE, SR = SPOT.slot

export function ring(g: Ctx) {
  g.fillStyle = UI.gold
  for (let i = 0, n = Math.ceil(SR * 7); i < n; i++) g.fillRect(Math.round(SX + Math.cos(i / n * 6.283) * (SR + 1)), Math.round(SY + Math.sin(i / n * 6.283) * (SR + 1)), 1, 1)
}
