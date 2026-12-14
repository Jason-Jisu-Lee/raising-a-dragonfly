import { ctx, mk, type Ctx } from '../../core/screen/canvas'
import { UNKNOWN as U } from '../../data/game/unknown'
import { UI } from '../../data/look/palette'
import { G } from '../../world/game/state'
import { sweep } from '../parts/disc'

const SIZE = 22, R = 14, FLASH = .15, HEX: Record<string, string> = { A: '#e9e2d4', B: '#e3c88a', C: '#f4e6b8', D: '#c9a45c' }
const ART = ['...AAAAA...', '....AAA....', '.....A.....', 'A.........A', 'AA...B...AA', 'AAA.BCD.AAA', 'AA...D...AA', 'A.........A', '.....A.....', '....AAA....', '...AAAAA...']
const art = ctx(mk(ART[0].length, ART.length))
ART.forEach((row, j) => [...row].forEach((ch, i) => {
  if (!HEX[ch]) return
  art.fillStyle = HEX[ch]
  art.fillRect(i, j, 1, 1)
}))

export function retreat(g: Ctx, cx: number, cy: number, on: boolean) {
  g.imageSmoothingEnabled = false
  g.globalAlpha = on ? 1 : .45
  g.drawImage(art.canvas, cx - SIZE / 2, cy - SIZE / 2, SIZE, SIZE)
  g.globalAlpha = 1
  if (G.flee >= 0) sweep(g, cx, cy, R, G.flee / U.hold, UI.text, 0, false)
  if (G.fled < FLASH) sweep(g, cx, cy, R, 1, '#fff', 0, false)
}
