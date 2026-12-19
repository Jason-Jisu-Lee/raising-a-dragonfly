import { sound } from '../../audio/player/sound'
import { clamp } from '../../core/math/clamp'
import { short } from '../../core/math/num'
import { afford, save } from '../../core/save/save'
import { barred, early, fee, lacks, need, owed } from '../../core/save/wild'
import type { Ctx } from '../../core/screen/canvas'
import { PREY } from '../../data/enemies/enemies'
import { HARM } from '../../data/game/hints'
import { QUOTA, WILD, type Wild } from '../../data/game/wild'
import { UI } from '../../data/look/palette'
import { H } from '../../data/look/screen'
import { where } from '../../world/place/place'
import { foe } from '../enemy/card'
import { critter } from '../parts/critter'
import { demand } from '../parts/demand'
import { details } from '../parts/details'
import { veil } from '../parts/veil'
import { NO } from '../recall/button'
import { text } from '../text/text'
import { IN } from './drawer'
import { jig, now } from './plan'
import { TALL, type Look } from './row'

const BAR = 'Requires a second Dragonfly', STAY = 1.5, FADE = 3
const quota = (w: Wild, k = owed(w), gap = ' ') => k && `${PREY[k].name} kills${gap}${save.caught[k] ?? 0} / ${QUOTA}`
const lacking = (w: Wild) => early(w) ? NO[0] : quota(w) || `Requires ${need(w)![0]}${need(w)![1] > 1 ? ' level ' + need(w)![1] : ''}`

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
  let seen = 0, open = false, pane = [0, 0, 0, 0], lane = pane
  const no: number[] = [], balk = (i = 0) => void (no[i] = now())
  const can = () => afford(fee(coming()[0])) && !barred(coming()[0])
  const on = (x: number, y: number, [l, t, h, w]: number[]) => x >= l && x < l + w && y >= t && y < t + h
  return {
    balk,
    jig: (i: number) => jig(no[i]),
    look(i: number, hot: boolean): Look {
      const w = coming()[i], ok = !i && can(), p = fee(w), img = w.kind && critter(w.kind)
      return {
        name: w.kind ? w.name : 'Expansion: ' + w.name, ok, hot, dot: false, lv: 0, of: 0, wide: 27, mark: '', price: p ? short(p) : '',
        ink: i ? UI.dim : hot ? UI.gold : UI.text, edge: ok ? hot ? UI.text : UI.gold : hot ? UI.border : UI.line,
        art: img && ((g, cx, cy) => g.drawImage(img, cx - (img.width >> 1), cy - (img.height >> 1))),
      }
    },
    hover(i: number, x: number, y: number) {
      return open = i >= 0 ? (seen = i, !!coming()[i]?.kind) : open && (on(x, y, pane) || on(x, y, lane))
    },
    click(i: number) {
      if (!i) buy()
      else balk(i), sound('tired')
    },
    over(g: Ctx, x: number, at: (i: number) => number, mx: number, my: number) {
      const w = coming()[seen], first = coming()[0], since = now() - (no[0] ?? -9), k = owed(w)
      if (!w?.kind) open = false
      if (open) lane = [x, at(seen), TALL, IN + 2], veil(g, to => {
        pane = details(to, { ...foe(w.kind!), harm: w.kind === HARM.kind ? HARM.row : '' }, (t, wide) => [x - wide, clamp(at(seen) - 2, 4, H - t - 4)], mx, my, 1)
        if (!seen && barred(w)) demand(to, BAR, pane[0], pane[1] - 21)
        if (k) demand(to, quota(w, k, '\n') || '', pane[0], pane[1] - 32)
      })
      if (since >= FADE || !first || !lacks(first) || !afford(fee(first)) || open && !seen && k) return
      g.globalAlpha = Math.min(1, (FADE - since) / (FADE - STAY))
      text(g, lacking(first), open && !seen ? pane[0] + 5 : x, open && !seen ? pane[1] - 9 : at(0) + 17, UI.foe, open && !seen ? undefined : 'r', UI.panel)
      g.globalAlpha = 1
    },
  }
}
