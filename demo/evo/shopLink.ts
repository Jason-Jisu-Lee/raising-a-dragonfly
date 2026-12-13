import { blend, type Ctx } from '../../core/screen/canvas'
import { UI } from '../../data/look/palette'
import type { P } from './shopWays'

const GAP = 16

export function link(g: Ctx, way: P[], path: P[], ink: string, lit: boolean, t: number) {
  const spark = [blend(ink, UI.night, .5), ink, UI.text], s = Math.floor(t * 18)
  const band = (k: number, col: string) => {
    g.fillStyle = col
    way.slice(1).forEach(([u, v], i) => {
      const [x, y] = way[i]
      g.fillRect(Math.min(x, u) - k, Math.min(y, v) - k, Math.abs(u - x) + 2 * k, Math.abs(v - y) + 2 * k)
    })
  }
  if (lit) band(3, blend(ink, UI.night, .75))
  band(2, ink)
  band(1, UI.night)
  if (lit) path.forEach(([x, y], i) => {
    const m = ((i - s) % GAP + GAP) % GAP
    if (m < 6) g.fillStyle = spark[m >> 1], g.fillRect(x - 1, y - 1, 2, 2)
  })
}
