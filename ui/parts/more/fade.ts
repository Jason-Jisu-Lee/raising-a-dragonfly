import type { Ctx } from '../../../core/screen/canvas'
import { UI } from '../../../data/look/palette'

const STEPS = [.55, .4, .3, .2, .1], BAND = 10

export function fade(g: Ctx, x: number, y: number, w: number, h: number, top: number, full: number) {
  g.fillStyle = UI.night
  for (let i = 0; i < STEPS.length; i++) {
    g.globalAlpha = STEPS[i]
    if (top > 0) g.fillRect(x, y + i * BAND, w, BAND)
    if (top < full - h) g.fillRect(x, y + h - (i + 1) * BAND, w, BAND)
  }
  g.globalAlpha = 1
}
