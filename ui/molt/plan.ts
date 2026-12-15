import { full } from '../../core/save/molt'
import type { Ctx } from '../../core/screen/canvas'
import { UI } from '../../data/look/palette'
import { H, W } from '../../data/look/screen'
import { text, width } from '../text/text'

export const R = W - 4, B = H - 6, SEC = width('20s'), BOX = [0, 0, 0, 0]

export const label = (t: number, unit = 's') => full() ? 'Max' : Math.ceil(t) + unit

export const fit = (x: number, y: number, w: number, h: number) => void (BOX[0] = x, BOX[1] = y, BOX[2] = w, BOX[3] = h)

export function count(g: Ctx, n: string, right: number, y: number, pop: number, edge?: string) {
  text(g, n, right, y, UI.text, 'r', edge)
  g.globalAlpha = pop
  if (pop) text(g, n, right, y, UI.gold, 'r')
  g.globalAlpha = 1
  return right - width(n)
}

export function glow(g: Ctx, x: number, y: number, w: number, h: number, pop: number) {
  if (!pop) return
  g.globalAlpha = pop
  g.fillStyle = UI.gold
  g.fillRect(x, y, w, h)
  g.globalAlpha = 1
}
