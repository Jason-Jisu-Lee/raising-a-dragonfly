import type { Ctx } from '../../core/screen/canvas'
import { UI } from '../../data/look/palette'
import { held, type Way } from './kit'

const SNAP = .16, WIDE = 12, FLASH = .1, BREATH = .5, ARM = 4, PAD = 1

function corners(g: Ctx, x: number, y: number, r: number, arm: number, col: string, back: boolean) {
  for (const [c, d] of back ? [[UI.panel, 1], [col, 0]] as const : [[col, 0]] as const) {
    g.fillStyle = c
    for (const a of [-1, 1]) for (const b of [-1, 1]) {
      g.fillRect((a < 0 ? x - r : x + r - arm + 1) + d, y + b * r + d, arm, 1)
      g.fillRect(x + a * r + d, (b < 0 ? y - r : y + r - arm + 1) + d, 1, arm)
    }
  }
}

export const lock: Way = {
  name: 'Lock-on',
  line: 'Faint brackets on hover; when marked, red brackets snap in from wide to tight, then breathe',
  over(g, s) {
    const r = s.r + PAD, u = Math.min(1, s.age / SNAP)
    if (!s.mark) return corners(g, s.x, s.y, r, ARM - 1, UI.dim, false)
    corners(g, s.x, s.y, r + Math.round(WIDE * (1 - u) ** 3) + (u < 1 ? 0 : held(s.age - SNAP, BREATH, 2)), ARM, s.age < SNAP + FLASH ? UI.text : UI.foe, true)
  },
}
