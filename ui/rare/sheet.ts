import type { Ctx } from '../../core/screen/canvas'
import { UI } from '../../data/look/palette'
import { W } from '../../data/look/screen'
import { box } from '../parts/panel'
import { text } from '../text/text'

const BW = 54, BH = 15, BX = W - BW >> 1

export const ok = (x: number, y: number, by: number) => x >= BX && x < BX + BW && y >= by && y < by + BH

export function sheet(g: Ctx, x: number, y: number, w: number, h: number) {
  const a = g.globalAlpha
  g.globalAlpha = .9 * a
  g.fillStyle = UI.panel
  g.fillRect(x + 2, y, w - 4, h)
  for (const i of [0, 1]) for (const e of [x + i, x + w - 1 - i]) g.fillRect(e, y + 2 - i, 1, h - 4 + 2 * i)
  g.globalAlpha = a
  g.fillStyle = UI.dim
  g.fillRect(x + 1, y, w - 2, 1)
}

export function button(g: Ctx, say: string, by: number, lit: boolean) {
  const col = lit ? UI.border : UI.line
  box(g, BX, by, BW, BH, col, col)
  text(g, say, W / 2, by + 11, lit ? UI.panel : UI.text, 'c')
}
