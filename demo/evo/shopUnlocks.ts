import type { Ctx } from '../../core/screen/canvas'
import { UI } from '../../data/look/palette'
import { badge } from '../../ui/parts/badge'
import { text } from '../../ui/text/text'
import { PILLARS } from './shopData'
import { rim } from './shopKit'

const L = 24, T = 48, PW = 340, PH = 296, COL = 166, TOP = T + 22

export function unlocks(g: Ctx, p: number) {
  const { name, adds } = PILLARS[p], all = Object.entries(adds)
  let y = TOP
  rim(g, L, T, PW, PH, UI.line, UI.panel)
  text(g, `${name} opens ${all.flatMap(([, l]) => l).length} new upgrades in the Lair`, L + 8, T + 15, UI.rare)
  all.forEach(([cat, list], i) => {
    const x = L + 8 + (i < 2 ? 0 : COL)
    if (i === 2) y = TOP
    text(g, cat, x, y + 8, UI.text)
    text(g, `+${list.length}`, x + COL - 8, y + 8, UI.rare, 'r')
    g.fillStyle = UI.line
    g.fillRect(x, y + 11, COL - 8, 1)
    list.forEach(([up, says, art], j) => {
      const e = y + 15 + j * 22
      badge(g, art, x, e)
      text(g, up, x + 17, e + 8, UI.text)
      text(g, says, x + 17, e + 18, UI.dim)
    })
    y += 18 + list.length * 22
  })
}
