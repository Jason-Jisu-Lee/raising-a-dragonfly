import { shade } from '../../core/draw/dissolve'
import type { Ctx } from '../../core/screen/canvas'
import { TRY } from '../../data/game/demo'
import { TRAIN } from '../../data/game/hints'
import { UI } from '../../data/look/palette'
import { H, W } from '../../data/look/screen'
import type { Prey } from '../../world/creatures/prey'
import { span } from '../../world/creatures/span'
import type { Sim } from '../../world/hunt/sim'
import { tag } from '../enemy/tag'
import { key } from '../parts/key'
import { marks } from '../parts/marks'
import { panel } from '../parts/panel'
import { text, width } from '../text/text'
import { hint } from './hint'

const CAP = 15, TOP = 28, LOW = 240, BARS = [76, 54]

export function train(g: Ctx, sim: Sim, hot: Prey | null, a: number) {
  const t = performance.now() / 1000, down = !!hot && t % .7 < .16, k = TRY.train > 1 ? 2 : 1, bars = TRY.train === 4
  if (bars) shade.n = Math.round(a * 16)
  g.globalAlpha = bars ? 1 : a
  TRAIN.say.forEach((lines, i) => {
    const cap = i * CAP * k, tall = (lines.length * 12 - 5) * k, pad = 6 + 3 * k, bar = BARS[i]
    const y = !bars ? (i ? LOW : TOP) + pad : (i ? H - bar * a : bar * (a - 1)) + (bar - tall) / 2 | 0
    if (bars) g.fillStyle = UI.panel, g.fillRect(0, i ? Math.round(H - bar * a) : 0, W, Math.round(bar * a))
    else if (i || TRY.train < 3) {
      const w = Math.max(...lines.map(width)) * k + cap + (i ? 2 * pad + 4 : 16)
      panel(g, W - w >> 1, y - pad, w, tall + 2 * pad, UI.border, UI.panel)
    }
    lines.forEach((l, j) => {
      const x = W - width(l) * k - cap >> 1, base = y + (7 + 12 * j) * k
      text(g, l, x, base, UI.text, undefined, i || TRY.train !== 3 ? undefined : UI.panel, k)
      if (!i) return
      g.save()
      g.imageSmoothingEnabled = false
      g.translate(x + (width(l) + 4) * k, base - 9 * k)
      g.scale(k, k)
      key(g, 0, 0, 'A', down)
      g.restore()
    })
  })
  g.globalAlpha = a
  if (hot && !sim.mark) marks(g, Math.round(hot.x), Math.round(hot.y - hot.h * .7), span(hot), UI.dim), tag(g, hot, span(hot), false, down)
  else hint(g, sim, hot, t)
  g.globalAlpha = 1
}
