import type { Ctx } from '../../core/screen/canvas'
import { UI } from '../../data/look/palette'

export function sheet(g: Ctx, x: number, y: number, w: number, h: number) {
  const a = g.globalAlpha
  g.globalAlpha = .8 * a
  g.fillStyle = UI.panel
  g.fillRect(x + 2, y, w - 4, h)
  for (const i of [0, 1]) for (const e of [x + i, x + w - 1 - i]) g.fillRect(e, y + 2 - i, 1, h - 4 + 2 * i)
  g.globalAlpha = a
  g.fillStyle = UI.dim
  g.fillRect(x + 1, y, w - 2, 1)
}
