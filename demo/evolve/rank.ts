import type { Ctx } from '../../core/screen/canvas'
import { UI } from '../../data/look/palette'
import { art, burst, CHEV, CX, CY, DEEP, LIT, step, tip, type Look } from './kit'

const W = 15, TOP = CY - 17, TALL = 34, BEND = 9

const span = (j: number) => j < TALL - BEND ? W : Math.round(W * (TALL - j) / BEND)

function shield(g: Ctx,y: number, edge: string, fill: string) {
  for (let j = 0; j < TALL; j++) {
    const s = span(j) - (j === 0 ? 1 : 0), t = span(j + 1) - 1
    g.fillStyle = edge
    g.fillRect(CX - s, y + j, s * 2 + 1, 1)
    if (j > 0 && j < TALL - 2 && t > 0) g.fillStyle = fill, g.fillRect(CX - t, y + j, t * 2 + 1, 1)
  }
}

export const rank: Look = {
  name: 'Rank chevrons',
  says: 'Shield with three chevrons lighting up one by one, the level-up rank badge of shooters and RPGs',
  at: (x, y) => y >= TOP && y < TOP + TALL && Math.abs(x - CX) <= span(y - TOP),
  draw(g, f) {
    const y = TOP + +f.down, n = step(f.t, 6) % 9, ink = f.hot ? UI.gold : UI.rare
    shield(g, y, ink, UI.panel)
    ;[0, 1, 2].forEach(k => art(g, CHEV, { '#': f.hot ? UI.gold : n > 3 ? n % 2 ? LIT : UI.rare : k < n ? UI.rare : DEEP }, CX - 5, y + 21 - k * 7))
    burst(g, f, 17)
    tip(g, f, TOP - 2)
  },
}
