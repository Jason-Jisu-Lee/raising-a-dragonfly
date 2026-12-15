import type { Ctx } from '../../core/screen/canvas'
import { UI } from '../../data/look/palette'

const HALF = [1, 2, 3, 3, 3, 2, 1]

export function icon(g: Ctx, x: number, y: number) {
  for (const edge of [1, 0]) {
    g.fillStyle = edge ? UI.panel : UI.text
    HALF.forEach((n, j) => g.fillRect(x + 3 - n - edge, y + j - edge, n * 2 + 1 + edge * 2, 1 + edge * 2))
  }
}
