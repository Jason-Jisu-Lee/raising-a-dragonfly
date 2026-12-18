import { clamp } from '../../core/math/clamp'
import type { Ctx } from '../../core/screen/canvas'
import { SPOT } from '../../data/game/hints'
import { UI } from '../../data/look/palette'
import { reach } from '../../world/creatures/draw'
import type { Prey } from '../../world/creatures/prey'
import { dim } from '../parts/dim'
import { key } from '../parts/key'
import { text, width } from '../text/text'

export function spot(g: Ctx, p: Prey, [sx, sy, n]: number[], u: number) {
  const a = u < 0 ? clamp(-u / SPOT.out) : clamp(u / SPOT.in), qx = Math.round(p.x), qy = Math.round(p.y - p.h * .7), rq = Math.max(SPOT.ring, Math.ceil(reach(p)) + 6)
  dim(g, [[sx, sy, SPOT.slot], [qx, qy, rq]], a)
  const dx = qx - sx, dy = qy - sy, d = Math.hypot(dx, dy)
  for (let i = SPOT.slot + 2; i <= d - rq - 2; i++) g.fillRect(Math.round(sx + dx * i / d), Math.round(sy + dy * i / d), 1, 1)
  const x = Math.round(sx - (width(SPOT.say) + 15) / 2), y = sy - SPOT.slot - 6
  text(g, SPOT.say, x, y, UI.text, undefined, UI.panel)
  key(g, x + width(SPOT.say) + 4, y - 9, String(n), u < 0)
  g.globalAlpha = 1
}
