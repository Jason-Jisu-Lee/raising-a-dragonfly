import { sound } from '../../audio/player/sound'
import type { Ctx } from '../../core/screen/canvas'
import { save } from '../../core/save/save'
import { LOOK } from '../../data/game/demo'
import { breath } from './breath'
import { corners } from './corners'
import { glow } from './glow'
import type { Spot } from './look'
import { marker } from './marker'
import { quiet } from './quiet'
import { underline } from './underline'

const LOOKS = [breath, marker, underline, corners, glow, quiet], EVERY = [30, 30, 45, 45, 30, 0], LOOP = 14, GAP = .6, COUNT = 6, AGAIN = 9
let from = -1, lap = -1, woke = -9, turned = -9, counted = save.count

export function pick(g: Ctx, u: number, draw: (g: Ctx, dy?: number, up?: number, n?: number) => void, s: Spot) {
  const i = Math.abs(LOOK.quest) - 1, look = LOOKS[i], now = performance.now() / 1000
  if (!look) return draw(g)
  if (LOOK.quest > 0) {
    const t = now - (from < 0 ? from = now : from), a = t % LOOP - GAP, n = Math.min(s.n, save.count + +(a >= COUNT))
    if (a < 0) return
    if (lap !== (lap = Math.floor(t / LOOP))) sound('cork')
    return look(g, a, s.n > 1 ? a - COUNT : -1, a - AGAIN, (to, dy, up) => draw(to, dy, up, n), s, n)
  }
  if (u < 1) [woke, counted] = [now - u, save.count]
  else if (save.count !== counted) [counted, turned] = [save.count, now]
  const a = now - woke, c = now - turned, idle = Math.min(a, c)
  look(g, a, c, EVERY[i] && idle >= EVERY[i] ? idle % EVERY[i] : -1, draw, s, save.count)
}
