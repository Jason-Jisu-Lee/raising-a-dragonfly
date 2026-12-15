import { sound } from '../../audio/player/sound'
import { clamp } from '../../core/math/clamp'
import { num } from '../../core/math/num'
import type { Ctx } from '../../core/screen/canvas'
import { save } from '../../core/save/save'
import { LOOK } from '../../data/game/demo'
import { UI } from '../../data/look/palette'
import { QUESTS } from '../../data/game/quests'
import { banner } from '../parts/banner'
import { gauge } from '../parts/bar'
import { icon, orb } from '../parts/icons'
import { text, width } from '../text/text'
import { pick } from './pick'
import { pop } from './pop'
import { shine } from './shine'

type Quest = typeof QUESTS[number]

const L = 12, T = 45, BAR = 64, WAIT = .35, FLY = .45, GAP = .09, HOLD = 3, SLIDE = .3, FAR = 270, MAX = 8, GLOW = .12, LINE = 12, GLINT = [.4, .5], EVERY = 30, DONE = 'Objective Complete'
let seen = save.quest, done: Quest | undefined, at = 0, come = -9, rung = true, shone = 0, counted = save.count

const now = () => performance.now() / 1000, ease = (u: number) => clamp(u) ** 2
const drops = () => Math.min(done!.blood, MAX), landed = () => Math.max(0, Math.min(drops(), Math.floor((now() - at - WAIT - FLY) / GAP) + 1))
const pay = (q: Quest) => q.gives ?? (q.blood ? '+' + num(q.blood) : ''), low = (q: Quest) => q.hint ? LINE : 0, under = (q: Quest) => q.n > 1 && pay(q) ? LINE : 0
const wide = (q: Quest) => Math.max(width(q.text), width(q.hint ?? ''), pay(q) ? width(pay(q)) + 8 : 0, q.n > 1 ? BAR + 6 + width(`0 / ${q.n}`) : 0)

function turn(q?: Quest) {
  done = q
  ;[seen, at] = [q ? seen + 1 : save.quest, now()]
  ;[come, rung] = q ? [at + HOLD + SLIDE, false] : [-9, true]
  if (q) sound('quest')
}

function sync() {
  if (done && now() - at >= HOLD + SLIDE * 2) done = undefined
  if (save.quest < seen) turn()
  else if (save.quest > seen && !done) turn(QUESTS[seen])
}

export const skip = () => turn()
export const said = () => seen

export const unpaid = () => QUESTS.slice(seen, save.quest).reduce((s, q) => s + q.blood, 0)

export function owed() {
  sync()
  return (done?.blood ? done.blood * (1 - landed() / drops()) : 0) + unpaid()
}

export const since = () => (sync(), now() - at - HOLD - SLIDE * 2)
export const lit = () => !!done && landed() > 0 && now() - at - WAIT - FLY - (landed() - 1) * GAP < GLOW

function track(g: Ctx, q: Quest, got: number, col: string, dx: number, tick: boolean, dy = 0, up = 0) {
  const l = L + dx, p = pay(q), y = dy + low(q), py = y + under(q)
  text(g, q.text, l, T + dy, col, undefined, UI.panel)
  if (q.hint) text(g, q.hint, l, T + LINE + dy, UI.text, undefined, UI.panel)
  if (q.n > 1) gauge(g, l, T + 7 + y, BAR, got / q.n, UI.accent), text(g, `${got} / ${q.n}`, l + BAR + 6, T + 13 + y - up, UI.accent, undefined, UI.panel)
  if (p) text(g, p, q.blood ? l + 9 : l, T + 13 + py, UI.gold, undefined, UI.panel)
  if (q.blood) orb(g, l + 3, T + 9 + py, '', UI.panel)
  if (tick) icon(g, 'tick', l + width(q.text) + 4, T - 6, UI.accent, UI.panel)
}

export function quest(g: Ctx, born: number) {
  sync()
  const q = QUESTS[save.quest], t = now() - at
  if (done && t < HOLD + SLIDE) {
    track(g, done, done.n, UI.gold, -ease((t - HOLD) / SLIDE) * FAR, true)
    banner(g, DONE, [], t, HOLD)
  } else if (q && born >= 0 && seen === save.quest) {
    const u = Math.min(born, now() - come), w = wide(q), l = low(q) + under(q), box = [L + w / 2 + 1.5, T + 4 + l / 2, w / 2 + 7.5, 17 + l / 2], draw = (to: Ctx, dy = 0, up = 0, n = save.count) => track(to, q, n, UI.text, 0, false, dy, up)
    if (!rung) sound('cork')
    if (LOOK.quest) pick(g, u, draw, { x: L, y: T, w, box, name: q.text, n: q.n, cx: L + BAR + 6, cy: T + 13 + low(q), pay: pay(q), px: q.blood ? L + 9 : L, py: T + 13 + l })
    else {
      pop(g, u, draw, box)
      const v = (u - GLINT[0]) / GLINT[1]
      if (v < 1 || save.count !== counted) [shone, counted] = [now(), save.count]
      shine(g, v < 1 ? v : (now() - shone + GLINT[1]) % EVERY / GLINT[1], draw, L, w, T - 11, T - 11 + l)
    }
  }
  rung ||= now() >= come
  if (!done) return
  const x = L + 3, y = T + 9 + low(done) + under(done)
  for (let i = 0; i < drops(); i++) {
    const u = (t - WAIT - i * GAP) / FLY, e = u * u * (3 - 2 * u)
    if (u > 0 && u < 1) orb(g, Math.round(x + (16 - x) * e), Math.round(y + (15 - y) * e - Math.sin(Math.PI * u) * 12), '', UI.panel)
  }
}
