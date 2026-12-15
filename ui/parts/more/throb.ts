import type { Ctx } from '../../../core/screen/canvas'
import { UI } from '../../../data/look/palette'

const INK = [UI.dim, UI.gold, UI.text, UI.gold], SLOW = .5
let done = false

export function throb(g: Ctx, x: number, y: number, w: number, h: number, top: number, full: number) {
  if (done ||= top > 0) return
  const thumb = Math.max(8, Math.round(h * h / full)), k = performance.now() / 1000 / SLOW & 3
  g.fillStyle = UI.gold
  if (k === 2) g.fillRect(x + w - 3, y - 1, 4, thumb + 2)
  g.fillStyle = INK[k]
  g.fillRect(x + w - 2, y, 2, thumb)
}
