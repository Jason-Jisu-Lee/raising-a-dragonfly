import type { Ctx } from '../../core/screen/canvas'
import { UI } from '../../data/look/palette'

const SNAP = .16, WIDE = 12, FLASH = .1, BREATH = .5
let on: unknown = null, since = 0

export function marks(g: Ctx, x: number, y: number, r: number, col: string) {
  g.fillStyle = col
  for (const a of [-1, 1]) for (const b of [-1, 1]) {
    g.fillRect(a < 0 ? x - r : x + r - 2, y + b * r, 3, 1)
    g.fillRect(x + a * r, b < 0 ? y - r : y + r - 2, 1, 3)
  }
}

export function lock(p: unknown, t: number, still: boolean) {
  if (p !== on) [on, since] = [p, t]
  const a = t - since, u = Math.min(1, a / SNAP)
  return [Math.round(WIDE * (1 - u) ** 3) + (u < 1 || still ? 0 : Math.floor((a - SNAP) / BREATH) % 2), a < SNAP + FLASH ? UI.text : UI.foe] as const
}
