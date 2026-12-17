import { clamp } from '../../core/math/clamp'
import type { Ctx } from '../../core/screen/canvas'
import { TRAIN as T } from '../../data/game/hints'
import type { Sim } from '../../world/hunt/sim'
import { reach } from '../quest/quest'
import { behind, box } from './box'

const TOP = 26
let lines: string[] = [], a = 0, last = 0, thin = 0

export const idle = () => a <= 0

export function lesson(g: Ctx, sim: Sim, want: string[] | null) {
  const now = performance.now() / 1000, dt = now - last, on = want && (a <= 0 || want === lines)
  last = now
  if (on) lines = want
  a = clamp(a + (on ? dt / T.in : -dt / T.out))
  if (a <= 0) return
  thin = clamp(thin + (behind(sim, lines, TOP, reach()) ? dt : -dt) / T.in)
  box(g, lines, TOP, a, undefined, thin, reach())
}
