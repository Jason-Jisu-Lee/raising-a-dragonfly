import type { Ctx } from '../../../core/screen/canvas'
import { UI } from '../../../data/look/palette'

export function caps(g: Ctx, x: number, y: number, w: number, h: number, top: number, full: number) {
  const bx = x + w - 3, run = h - 10, room = full - h, thumb = Math.max(8, Math.round(run * h / full))
  g.fillStyle = UI.night
  g.fillRect(bx - 1, y, 5, h)
  g.fillStyle = UI.line
  g.fillRect(bx, y + 5, 3, run)
  g.fillStyle = UI.gold
  g.fillRect(bx, y + 5 + Math.round(top / room * (run - thumb)), 3, thumb)
  for (let up = 1; up >= 0; up--) {
    g.fillStyle = (up ? top > 0 : top < room) ? UI.gold : UI.line
    for (let i = 0; i < 3; i++) g.fillRect(bx - 1 + i, up ? y + 2 - i : y + h - 3 + i, 5 - 2 * i, 1)
  }
}
