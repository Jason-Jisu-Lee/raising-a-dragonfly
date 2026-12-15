import type { Ctx } from '../../core/screen/canvas'
import { UI } from '../../data/look/palette'
import { disc } from '../parts/disc'
import { text } from '../text/text'
import { icon } from './icon'
import { B, count, fit, R } from './plan'

const RAD = 10, CX = R - RAD - 1, CY = B - RAD - 1, BAND: number[][] = []
for (let j = -RAD; j <= RAD; j++) for (let i = -RAD; i <= RAD; i++) {
  const d = Math.hypot(i, j)
  if (d > RAD - 2.6 && d <= RAD + .4) BAND.push([i, j, (Math.atan2(i, -j) / (Math.PI * 2) + 1) % 1])
}

export function ring(g: Ctx, t: number, of: number, n: string, pop: number) {
  const x = count(g, n, CX - RAD - 4, CY + 4, pop, UI.panel) - 15
  icon(g, x, CY - 5)
  disc(g, CX, CY, RAD, UI.line)
  g.fillStyle = UI.dim
  for (const [i, j, a] of BAND) if (a < t / of) g.fillRect(CX + i, CY + j, 1, 1)
  g.globalAlpha = pop
  g.fillStyle = UI.gold
  if (pop) for (const [i, j] of BAND) g.fillRect(CX + i, CY + j, 1, 1)
  g.globalAlpha = 1
  text(g, String(Math.ceil(t)), CX + .5, CY + 4, UI.text, 'c')
  fit(x + 1, CY - RAD, R - x - 1, RAD * 2 + 1)
}
