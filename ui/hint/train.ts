import { shade } from '../../core/draw/dissolve'
import { clamp } from '../../core/math/clamp'
import type { Ctx } from '../../core/screen/canvas'
import { TRY } from '../../data/game/demo'
import { SPOT, TRAIN as T } from '../../data/game/hints'
import { UI } from '../../data/look/palette'
import { H, W } from '../../data/look/screen'
import type { Prey } from '../../world/creatures/prey'
import { span } from '../../world/creatures/span'
import type { Sim } from '../../world/hunt/sim'
import { tag } from '../enemy/tag'
import { dim } from '../parts/dim'
import { key } from '../parts/key'
import { marks } from '../parts/marks'
import { sheet } from '../parts/sheet'
import { text, width } from '../text/text'
import { hint, nearest } from './hint'

const CAP = 15, LOW = 240, WIDE = Math.max(width(T.say[0]), width(T.say[1]) + CAP) + 24, TALL = 35

export function train(g: Ctx, sim: Sim, hot: Prey | null, a: number) {
  const p = hot ?? sim.mark ?? nearest(sim), t = performance.now() / 1000, lit = TRY.train !== 2, boxed = TRY.train > 1
  if (!p) return
  const x = Math.round(p.x), y = Math.round(p.y - p.h * .7), cy = y - 8, low = cy + T.ring + (boxed ? 14 : 6), top = !lit ? LOW : low + TALL > H - 4 ? cy - T.ring - 14 - TALL : low, mid = lit ? clamp(x, WIDE / 2 + 4, W - WIDE / 2 - 4) : W / 2, left = Math.round(mid - WIDE / 2)
  if (lit) dim(g, [[x, cy, T.ring]], a), shade.n = Math.round(SPOT.dim * a * 16)
  g.globalAlpha = a
  if (boxed) {
    if (lit) g.fillRect(x, top > cy ? cy + T.ring + 2 : top + TALL, 1, 12)
    sheet(g, left, top, WIDE, TALL)
  }
  const edge = boxed ? undefined : UI.panel, from = Math.round(mid - (width(T.say[1]) + CAP) / 2)
  text(g, T.say[0], Math.round(mid), top + 15, UI.text, 'c', edge)
  text(g, T.say[1], from, top + 27, UI.text, undefined, edge)
  key(g, from + width(T.say[1]) + 4, top + 18, 'A', !!hot && t % .7 < .16)
  if (hot && !sim.mark) marks(g, x, y, span(hot), UI.dim), tag(g, hot, span(hot), false, t % .7 < .16)
  else hint(g, sim, hot, t)
  g.globalAlpha = 1
}
