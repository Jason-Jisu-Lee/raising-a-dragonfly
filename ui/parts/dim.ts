import { ctx, mk, type Ctx } from '../../core/screen/canvas'
import { SPOT } from '../../data/game/hints'
import { UI } from '../../data/look/palette'
import { H, W } from '../../data/look/screen'

const shade = ctx(mk(W, H))

export function dim(g: Ctx, spots: number[][], a: number) {
  shade.fillStyle = UI.night
  shade.fillRect(0, 0, W, H)
  for (const [x, y, R] of spots) for (let j = -R; j <= R; j++) {
    const d = Math.floor(Math.sqrt(R * R - j * j))
    shade.clearRect(x - d, y + j, 2 * d + 1, 1)
  }
  g.globalAlpha = SPOT.dim * a
  g.drawImage(shade.canvas, 0, 0)
  g.globalAlpha = a
  g.fillStyle = UI.gold
  for (const [x, y, R] of spots) for (let i = 0, n = Math.ceil(R * 7); i < n; i++) g.fillRect(Math.round(x + Math.cos(i / n * 6.283) * (R + 1)), Math.round(y + Math.sin(i / n * 6.283) * (R + 1)), 1, 1)
}
