import type { Ctx } from '../../core/screen/canvas'
import { UI } from '../../data/look/palette'
import { text, width } from '../text/text'

export function shine(g: Ctx, v: number, str: string, x: number, y: number) {
  if (v <= 0 || v >= 1) return
  const at = Math.round(x - 14 + v * (width(str) + 21))
  g.save()
  g.beginPath()
  for (let j = 0; j < 11; j++) for (const [i, w] of [[0, 8], [10, 2]]) g.rect(at + i - (j >> 1), y - 8 + j, w, 1)
  g.clip()
  text(g, str, x, y, '#fff', undefined, UI.dim)
  g.restore()
}
