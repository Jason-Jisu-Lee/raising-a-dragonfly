import { sound } from '../../audio/player/sound'
import { clamp } from '../../core/math/clamp'
import { short } from '../../core/math/num'
import { afford, save } from '../../core/save/save'
import { barred, early, fee, lacks, owed } from '../../core/save/wild'
import type { Ctx } from '../../core/screen/canvas'
import { PREY } from '../../data/enemies/enemies'
import { QUOTA, WILD, type Wild } from '../../data/game/wild'
import { NEEDS } from '../../data/lair/open'
import { UI } from '../../data/look/palette'
import { H } from '../../data/look/screen'
import { where } from '../../world/place/place'
import { foe } from '../enemy/card'
import { critter } from '../parts/critter'
import { demand } from '../parts/demand'
import { details } from '../parts/details'
import { NO } from '../recall/button'
import { text } from '../text/text'
import { jig, now } from './plan'
import type { Look } from './row'

const ART = 27, REACH = 6, GRACE = 280, BAR = 'Requires a second Dragonfly', STAY = 1.5, FADE = 3
const quota = (w: Wild, k = owed(w)) => k && `Requires ${QUOTA} ${PREY[k].name} kills`
const lacking = (w: Wild) => early(w) ? NO[0] : quota(w) || `Requires ${NEEDS[w.kind!][0]}${NEEDS[w.kind!][1] > 1 ? ' level ' + NEEDS[w.kind!][1] : ''}`

export function coming() {
  const out: Wild[] = [], first = WILD[save.got]
  if (!save.fed || !first || first.kind && first.stage > where.stage) return out
  for (let i = save.got; i < WILD.length; i++) {
    out.push(WILD[i])
    if (!WILD[i].kind) break
  }
  return out
}

export function preyCards(buy: () => void) {
  let seen = 0, open = false, left = 0, pane = [0, 0, 0, 0]
  const no: number[] = [], balk = (i = 0) => void (no[i] = now())
  const can = () => afford(fee(coming()[0])) && !barred(coming()[0])
  const inside = (x: number, y: number) => open && x >= pane[0] - REACH && x < pane[0] + pane[3] + REACH && y >= pane[1] - REACH && y < pane[1] + pane[2] + REACH
  return {
    balk,
    jig: (i: number) => jig(no[i]),
    look(i: number, hot: boolean): Look {
      const w = coming()[i], ok = !i && can(), p = fee(w), img = w.kind && critter(w.kind)
      return {
        name: w.kind ? w.name : 'Expansion: ' + w.name, ok, hot, dot: false, lv: '', mark: '', price: p ? short(p) : '', wide: img ? ART : -5,
        ink: i ? UI.dim : hot ? UI.gold : UI.text, edge: ok ? hot ? UI.text : UI.gold : hot ? UI.border : UI.line,
        art: (g, cx, cy) => img && g.drawImage(img, cx - (img.width >> 1), cy - (img.height >> 1)),
      }
    },
    hover(i: number, x: number, y: number) {
      if (i >= 0) [seen, open, left] = [i, !!coming()[i]?.kind, 0]
      else if (inside(x, y)) left = 0
      else if (open) left ||= performance.now()
      return inside(x, y)
    },
    click(i: number) {
      if (!i) buy()
      else balk(i), sound('tired')
    },
    over(g: Ctx, x: number, at: (i: number) => number, mx: number, my: number) {
      const w = coming()[seen], first = coming()[0], since = now() - (no[0] ?? -9), k = owed(w)
      if (left && performance.now() - left > GRACE || !w?.kind) open = false
      if (open) pane = details(g, foe(w.kind!), (t, wide) => [x - wide, clamp(at(seen) - 2, 4, H - t - 4)], mx, my)
      if (open && !seen && barred(w)) demand(g, BAR, pane[0], pane[1] - 21)
      if (open && k) demand(g, `${quota(w, k)}\n${save.caught[k] ?? 0} / ${QUOTA}`, pane[0], pane[1] - 32)
      if (since >= FADE || !first || !lacks(first) || !afford(fee(first)) || open && !seen && k) return
      g.globalAlpha = Math.min(1, (FADE - since) / (FADE - STAY))
      text(g, lacking(first), open && !seen ? pane[0] + 5 : x, open && !seen ? pane[1] - 9 : at(0) + 15, UI.foe, open && !seen ? undefined : 'r', UI.panel)
      g.globalAlpha = 1
    },
  }
}
