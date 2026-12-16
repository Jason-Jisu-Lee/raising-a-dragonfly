import { ctx, mk, type Ctx } from '../../core/screen/canvas'
import { H, VEIL, W } from '../../data/look/screen'

const layer = ctx(mk(W, H))

export function veil(g: Ctx, draw: (to: Ctx) => void, see = VEIL) {
  layer.clearRect(0, 0, W, H)
  draw(layer)
  g.globalAlpha = see
  g.drawImage(layer.canvas, 0, 0)
  g.globalAlpha = 1
}
