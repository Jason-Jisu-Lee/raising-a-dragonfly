import { sound } from '../../audio/player/sound'
import { clamp } from '../../core/math/clamp'
import { short } from '../../core/math/num'
import { afford, save } from '../../core/save/save'
import { barred, early, fee, free, lacks, need, owed } from '../../core/save/wild'
import type { Ctx } from '../../core/screen/canvas'
import { PREY } from '../../data/enemies/enemies'
import { HARM } from '../../data/game/hints'
import { QUOTA, WILD, type Wild } from '../../data/game/wild'
import { SLIDE } from '../../data/lair/open'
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

const BAR = 'Requires a second Dragonfly', ALL = 'Unlock all prey', STAY = 1.5, FADE = 3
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

const whole = () => {
  const kinds = coming().filter(w => w.kind)
  return kinds.length > 0 && kinds.every(free)
}
const cards = () => {
  const list = coming(), paid = list.findIndex(w => !free(w))
  return paid < 0 ? list.length : Math.min(list.length, paid + 2)
}

export function preyCards(buy: (all?: boolean) => void) {
  let miss = 0, got = -1, slid = -9, seen = 0, open = false, pane = [0, 0, 0, 0], lane = pane
  const no: number[] = [], balk = (i = 0) => void ([miss, no[i]] = [i, now()])
  const can = () => afford(fee(coming()[0])) && !barred(coming()[0])
  const on = (x: number, y: number, [l, t, h, w]: number[]) => x >= l && x < l + w && y >= t && y < t + h
  const take = (all = false) => {
    const was = save.got
    if (coming()[0]?.kind || now() - slid >= SLIDE) buy(all)
    if (save.got !== was) slid = now()
  }
  return {
    balk,
    whole,
    cards,
    all: (hot: boolean): Look => ({ name: ALL, ok: true, hot, dot: false, lv: 0, of: 0, wide: 0, mark: '', price: '', ink: hot ? UI.gold : UI.text, edge: hot ? UI.text : UI.gold, mid: true }),
    every: () => take(true),
    jig: (i: number) => jig(no[i]),
    look(i: number, hot: boolean): Look {
      const w = coming()[i], ok = !i && can(), p = fee(w), img = w.kind && critter(w.kind)
      return {
        name: w.kind ? w.name : 'Expansion: ' + w.name, ok, hot, dot: false, lv: 0, of: 0, wide: 27, mark: '', price: p ? short(p) : '',
        ink: i && !free(w) ? UI.dim : hot ? UI.gold : UI.text, edge: ok ? hot ? UI.text : UI.gold : hot ? UI.border : UI.line,
        art: img && ((g, cx, cy) => g.drawImage(img, cx - (img.width >> 1), cy - (img.height >> 1))),
      }
    },
    hover(i: number, x: number, y: number) {
      return open = i >= 0 ? (seen = i, !!coming()[i]?.kind) : open && (on(x, y, pane) || on(x, y, lane))
    },
    click(i: number) {
      if (!i) take()
      else balk(i), sound('tired')
    },
    over(g: Ctx, x: number, at: (i: number) => number, mx: number, my: number) {
      if (got !== save.got) [got, miss, no.length] = [save.got, 0, 0]
      const list = coming(), w = list[seen], first = list[0], since = now() - (no[miss] ?? -9), k = owed(w), here = open && seen === miss
      if (!w?.kind) open = false
      if (open) lane = [x, at(seen), TALL, IN + 2], veil(g, to => {
        pane = details(to, { ...foe(w.kind!), harm: w.kind === HARM.kind ? HARM.row : '' }, (t, wide) => [x - wide, clamp(at(seen) - 2, 4, H - t - 4)], mx, my, 1)
        if (!seen && barred(w)) demand(to, BAR, pane[0], pane[1] - 21)
        if (k) demand(to, quota(w, k, '\n') || '', pane[0], pane[1] - 32)
      })
      if (since >= FADE || !first || miss >= cards() || !miss && (!lacks(first) || !afford(fee(first))) || open && seen === miss && k) return
      g.globalAlpha = Math.min(1, (FADE - since) / (FADE - STAY))
      text(g, miss ? `Requires ${list[miss - 1].name}` : lacking(first), here ? pane[0] + 5 : x, here ? pane[1] - 9 : at(miss) + 17, UI.foe, here ? undefined : 'r', UI.panel)
      g.globalAlpha = 1
    },
  }
}
