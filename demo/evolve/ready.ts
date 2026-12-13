import { UI } from '../../data/look/palette'
import { disc } from '../../ui/parts/disc'
import { gem } from '../../ui/parts/icons'
import { burst, CX, CY, DEEP, LIT, round, step, tip, type Look } from './kit'

const R = 16, FILL = 1.2, BAND: number[][] = []
for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) {
  const d = Math.hypot(i, j)
  if (d > R - 3.4 && d <= R + .4) BAND.push([i, j, (Math.atan2(i, -j) / (Math.PI * 2) + 1) % 1])
}

export const ready: Look = {
  name: 'Ready ring',
  says: 'Radial charge ring that fills, then pulses when ready, as on MOBA ultimates and mobile claim buttons',
  at: round(R),
  draw(g, f) {
    const y = CY + +f.down, part = Math.min(1, step(f.t, 30) / 30 / FILL), on = part >= 1, beat = on && step(f.t - FILL, 3) % 2 === 0
    disc(g, CX, y, R, UI.line)
    for (const [i, j, a] of BAND) {
      g.fillStyle = a >= part ? DEEP : f.hot ? UI.gold : beat ? LIT : UI.rare
      g.globalAlpha = a >= part ? .5 : 1
      g.fillRect(CX + i, y + j, 1, 1)
    }
    g.globalAlpha = 1
    gem(g, CX, y, on ? f.hot ? UI.gold : UI.rare : UI.dim, 6)
    if (on && beat) g.fillStyle = '#fff', g.fillRect(CX - 2, y - 3, 1, 2)
    burst(g, f, R)
    tip(g, f, CY - R - 6)
  },
}
