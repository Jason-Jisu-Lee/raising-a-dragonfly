import type { Ctx } from '../../../core/screen/canvas'
import { UI } from '../../../data/look/palette'
import { text, width } from '../../text/text'

export function count(g: Ctx, x: number, y: number, w: number, h: number, top: number, full: number, pitch: number) {
  for (let up = 1; up >= 0; up--) {
    const n = Math.ceil((up ? top : full - h - top) / pitch)
    if (n <= 0) continue
    const say = n + ' more', tw = width(say) + 8, tx = x + (w - tw >> 1), ty = up ? y - 7 : y + h - 3
    g.fillStyle = UI.night
    g.fillRect(tx - 3, ty, tw + 6, 10)
    text(g, say, tx, ty + 8, UI.gold)
    g.fillStyle = UI.gold
    for (let i = 0; i < 3; i++) g.fillRect(tx + tw - 5 + i, ty + (up ? 6 - i : 4 + i), 5 - 2 * i, 1)
  }
}
