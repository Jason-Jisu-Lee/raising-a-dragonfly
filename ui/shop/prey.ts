import { sound } from '../../audio/player/sound'
import { short } from '../../core/math/num'
import { shake } from '../../core/math/shake'
import { afford, save } from '../../core/save/save'
import { barred, early, fee, free, lacks, owed } from '../../core/save/wild'
import type { Ctx } from '../../core/screen/canvas'
import { PREY } from '../../data/enemies/enemies'
import { QUOTA, WILD, type Wild } from '../../data/game/wild'
import { NEEDS } from '../../data/lair/open'
import { UI } from '../../data/look/palette'
import { W } from '../../data/look/screen'
import { where } from '../../world/place/place'
import { foe } from '../enemy/card'
import { demand } from '../parts/demand'
import { details } from '../parts/details'
import { icon, orb } from '../parts/icons'
import { critter } from '../parts/critter'
import { box } from '../parts/panel'
import { NO } from '../recall/button'
import { text, width } from '../text/text'

const TALL = 30, GAP = 2, LOCK = 20, REACH = 6, GRACE = 280, BAR = 'Requires a second Dragonfly', STAY = 1.5, FADE = 3, PAD = 5
const label = (w: Wild) => 'Expansion: ' + w.name, cost = (w: Wild) => free(w) ? '' : short(w.cost)
const size = (w: Wild, i: number) => i > 1 ? LOCK : !w.kind ? Math.max(62, width(label(w)) + 10) : critter(w.kind).width + PAD * 2 + (cost(w) ? width(cost(w)) + 11 : 0)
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

export function preyRow(buy: () => void, top: number) {
  let hot = -1, seen = 0, open = false, left = 0, mx = -1, my = -1, pane = [0, 0, 0, 0], x0 = 0, y0 = 0
  const no: number[] = [], balk = (i = 0) => void (no[i] = performance.now() / 1000)
  const can = () => afford(fee(coming()[0])) && !barred(coming()[0])
  const spot = (i: number) => coming().slice(0, i).reduce((x, w, j) => x + size(w, j) + GAP, x0)
  const at = (x: number, y: number, n?: number) => y >= y0 && y < y0 + TALL ? coming().slice(0, n).findIndex((w, i) => x >= spot(i) && x < spot(i) + size(w, i)) : -1
  const inside = (x: number, y: number) => open && x >= pane[0] - REACH && x < pane[0] + pane[3] + REACH && y >= pane[1] - REACH && y < pane[1] + pane[2] + REACH
  return {
    wide: () => coming().reduce((n, w, i) => n + size(w, i) + GAP, 8 - GAP),
    balk,
    hover(x: number, y: number) {
      const was = hot
      ;[mx, my, hot] = [x, y, at(x, y, 2)]
      if (hot >= 0 && hot !== was) sound('tap')
      if (hot >= 0) [seen, open, left] = [hot, !!coming()[hot]?.kind, 0]
      else if (inside(x, y)) left = 0
      else if (open) left ||= performance.now()
      return !hot && can() || inside(x, y)
    },
    click(x: number, y: number) {
      const i = at(x, y)
      if (!i) buy()
      else if (i > 0) balk(i), sound('tired')
      return i >= 0 || inside(x, y)
    },
    draw(g: Ctx, x: number, y: number) {
      ;[x0, y0] = [x + 4, y + 6]
      coming().forEach((w, i) => {
        const cx = spot(i) + shake(performance.now() / 1000 - (no[i] ?? -9), .24), cw = size(w, i), on = !i && can(), lit = i === hot || open && seen === i, p = cost(w)
        box(g, cx, y0, cw, TALL, on ? lit ? UI.text : UI.gold : lit ? UI.border : UI.line, UI.panel)
        if (i > 1) return icon(g, 'lock', cx + 7, y0 + 11, UI.faint)
        if (w.kind) g.drawImage(critter(w.kind), cx + PAD, y0 + (TALL - critter(w.kind).height >> 1))
        else text(g, label(w), cx + 5, y0 + 11, on ? UI.gold : i ? UI.dim : UI.text)
        if (!p) return
        text(g, p, cx + cw - 5, w.kind ? y0 + 19 : y0 + 25, on ? UI.text : UI.dim, 'r')
        orb(g, cx + cw - 10 - width(p), w.kind ? y0 + 15 : y0 + 21, on ? '' : UI.dim)
      })
    },
    over(g: Ctx) {
      const w = coming()[seen], first = coming()[0], since = performance.now() / 1000 - (no[0] ?? -9), k = owed(w)
      if (left && performance.now() - left > GRACE || !w?.kind) open = false
      if (open) pane = details(g, foe(w.kind!), (t, w) => [Math.max(4, Math.min(W - w - 4, spot(seen))), top - 6 - t], mx, my)
      if (open && !seen && barred(w)) demand(g, BAR, pane[0], pane[1] - 21)
      if (open && k) demand(g, `${quota(w, k)}\n${save.caught[k] ?? 0} / ${QUOTA}`, pane[0], pane[1] - 32)
      if (since >= FADE || !first || !lacks(first) || !afford(fee(first)) || open && !seen && k) return
      g.globalAlpha = Math.min(1, (FADE - since) / (FADE - STAY))
      text(g, lacking(first), open && !seen ? pane[0] + 5 : x0, open && !seen ? pane[1] - 9 : top - 6, UI.foe, undefined, UI.panel)
      g.globalAlpha = 1
    },
  }
}
