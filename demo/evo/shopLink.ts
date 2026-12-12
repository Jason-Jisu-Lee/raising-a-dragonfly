import { blend, type Ctx } from '../../core/screen/canvas'
import { UI } from '../../data/look/palette'
import { diamond } from './shopCrest'
import type { P } from './shopWays'

const GAP = 16

export function link(g: Ctx, path: P[], knots: P[], ink: string, lit: boolean, t: number) {
  const glow = blend(ink, UI.night, .75), spark = [blend(ink, UI.night, .5), ink, UI.text], s = Math.floor(t * 18)
  const band = (k: number, col: string) => {
    g.fillStyle = col
    for (const [x, y] of path) g.fillRect(x - k, y - k, 2 * k, 2 * k)
  }
  if (lit) band(3, glow), knots.forEach(([x, y]) => diamond(g, x, y, 5, glow))
  band(2, ink)
  band(1, UI.night)
  if (lit) path.forEach(([x, y], i) => {
    const m = ((i - s) % GAP + GAP) % GAP
    if (m < 6) g.fillStyle = spark[m >> 1], g.fillRect(x - 1, y - 1, 2, 2)
  })
  for (const [x, y] of knots) {
    ;[ink, UI.night, lit ? ink : UI.line].forEach((c, i) => diamond(g, x, y, 4 - i, c))
    if (lit) diamond(g, x, y, 1, UI.text)
  }
}
