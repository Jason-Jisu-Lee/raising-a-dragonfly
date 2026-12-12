import { sound } from '../../audio/player/sound'
import { clamp } from '../../core/math/clamp'
import { short as brief } from '../../core/math/num'
import { shake } from '../../core/math/shake'
import { afford, buy as learn, level, price, progress, save, store } from '../../core/save/save'
import type { Ctx } from '../../core/screen/canvas'
import { QUESTS } from '../../data/game/quests'
import { GOALS, SPECIAL } from '../../data/lair/open'
import { UI } from '../../data/look/palette'
import { H, W } from '../../data/look/screen'
import type { Sim } from '../../world/hunt/sim'
import { noted } from '../lair/fresh'
import { rite } from '../lair/molting/moment'
import { full, listed, needs, seen, short } from '../lair/rules'
import { sorter } from '../lair/sort'
import { badge } from '../parts/badge'
import { dot } from '../parts/dot'
import { frame } from '../parts/frame'
import { icon } from '../parts/icons'
import { box, panel } from '../parts/panel'
import { since } from '../quest/quest'
import { text, width } from '../text/text'
import { upgradeCard } from './card'
import { preyRow } from './prey'
import { skills } from './skills'

const X = 90, TY = 304, BY = 318, STEP = 28, FIT = 14, BODY = 42, MW = 196, PREY = 'Prey', KEEP = 'Keep open', OPEN = QUESTS.findIndex(q => q.gives && q.kind === 'ladybug')
const POP = .22, RISE = .18, GLOW = 1.9, DIM = 3.4, SEE = .6
const tri = (g: Ctx, x: number, y: number, way: number) => [0, 1, 2].forEach(i => (g.fillStyle = UI.text, way > 1 ? g.fillRect(x + i, y + 2 - i, 5 - 2 * i, 1) : way ? g.fillRect(way > 0 ? x + i : x + 2 - i, y + i, 1, 5 - 2 * i) : g.fillRect(x + i, y + i, 5 - 2 * i, 1)))

export const SLOTS = [X, TY, 170, H - TY]

export function shopBar(buy: () => void, learned: (name: string) => void) {
  const prey = preyRow(buy, TY), acts = skills()
  let on = PREY, from = 0, hot = -1, over = '', menu = false, pick = sorter(0, 0, 0), knob = -1, keep = false, nudged = '', nudge = -9, mx = -1, my = -1, up = true, been = false, gone = 0, lair = save.quest > OPEN, last = save.quest, born = -9, popped = 0, held = false
  const clock = () => performance.now() / 1000, age = () => clock() - born
  const names = () => [...save.fed ? [PREY] : [], ...lair ? listed(0, false).map(t => t.name) : []]
  const tab = () => names().includes(on) ? on : names()[0]
  const bill = (name: string) => short(name).length ? undefined : price(name)
  const rank = () => (listed(0, false).find(t => t.name === tab())?.items ?? []).filter(it => !it.off && seen(0, tab(), it) && (save.all || !full(it.name)))
    .sort((a, b) => save.cheap && (bill(a.name) ?? Infinity) - (bill(b.name) ?? Infinity) || 0)
  let row: ReturnType<typeof rank> = []
  const arrange = () => void (row = rank()), step = (d: number) => from !== (from = Math.max(0, Math.min(row.length - FIT, from + d)))
  const spans = () => names().reduce<[string, number, number][]>((a, n) => [...a, [n, a.length ? a.at(-1)![1] + a.at(-1)![2] + 1 : X, width(n) + 10]], [])
  const late = (i: number) => (i - +(names()[0] === PREY)) * POP, there = () => spans().filter((_, i) => names()[i] === PREY || age() >= late(i))
  const end = (list = spans()) => (list.at(-1)?.[1] ?? X) + (list.at(-1)?.[2] ?? 0), opt = () => end(there()) + 4
  const more = () => row.length > FIT, body = () => Math.max(end() + 36 - X, tab() === PREY ? prey.wide() : Math.min(FIT, row.length) * STEP + 8 + +more() * 18)
  const inY = (y: number, top: number, tall: number) => y >= top && y < top + tall, left = () => X + 4 + +more() * 9
  const slot = (x: number, y: number) => tab() !== PREY && inY(y, BY, BODY) && x >= left() && (x - left()) / STEP < Math.min(FIT, row.length) ? from + ((x - left()) / STEP | 0) : -1
  const open = () => up && names().length > 0, tall = () => lair ? 38 : 22, wide = () => lair ? MW : width(KEEP) + 30, px = () => Math.min(opt(), W - wide() - 4), py = () => TY - tall() - 2
  const hit = (x: number, y: number) => y >= TY && x >= X && x < (y < BY ? opt() + 32 : X + body() + (acts.wide() && acts.wide() + 6))
  return {
    balk: prey.balk,
    cast: acts.cast,
    spot: acts.spot,
    place: acts.place,
    cancel: () => acts.cancel(),
    roll(d: number) {
      if (!open() || !more() || !inY(my, TY, H - TY) || mx < X || mx >= X + body()) return false
      step(d)
      return true
    },
    hover(x: number, y: number) {
      const was = hot, tabbed = over
      ;[mx, my, hot, over, held] = [x, y, -1, '', false]
      acts.hover(x, y, open())
      if (!names().length) return false
      if (!up) return up = inY(y, H - 10, 10) && x >= X && x < X + 40
      held = x >= X - 8 && x < X + body() + acts.wide() + 16 && y >= TY - (menu ? tall() + 10 : 8)
      been ||= held
      gone = !save.keep && been && !held ? gone || performance.now() : 0
      over = inY(y, TY, 15) ? spans().find(([, sx, w]) => x >= sx && x < sx + w)?.[0] ?? (x >= opt() && x < opt() + 15 ? 'key' : x >= opt() + 17 && x < opt() + 32 ? 'fold' : '') : ''
      if (over && over !== tabbed) sound('hover')
      knob = menu && lair ? pick.at(x, y) : -1
      keep = menu && x >= px() + 7 && x < px() + 26 + width(KEEP) && inY(y, py() + tall() - 16, 13)
      const mine = hit(x, y) || keep || menu && pick.live(knob)
      if (tab() === PREY) return (prey.hover(x, y) && !(gone = 0)) || mine
      hot = slot(x, y)
      if (hot >= 0 && hot !== was) sound('tap')
      return mine
    },
    click(x: number, y: number) {
      if (!open()) return false
      if (acts.click(x, y)) return true
      if (keep) return save.keep = !save.keep, store(), true
      if (menu && pick.live(knob)) return pick.flip(knob), from = 0, arrange(), true
      const was = menu, it = row[hot]
      menu = false
      if (over === 'key') return menu = !was, pick = sorter(px() + 7, px() + MW - 7, py() + 5), true
      if (over === 'fold') return [up, been] = [false, true], true
      if (over) return [on, from] = [over, 0], arrange(), true
      if (tab() === PREY) return prey.click(x, y) || hit(x, y)
      if (!it) return hit(x, y) && (inY(y, BY, BODY) && x < X + body() && step(x < left() ? -1 : x >= left() + FIT * STEP ? 1 : 0) && sound('tap'), true)
      const c = bill(it.name), rare = SPECIAL.includes(it.name)
      if (short(it.name).length || !c || !afford(c)) [nudged, nudge] = [it.name, clock()], sound('tired')
      else rare && (rite.start(left() + (hot - from) * STEP + 13, BY + 12), hot = -1), learn(it.name), noted(it.name), sound('buy'), progress(GOALS[it.name] ?? '', rare), store(), learned(it.name)
      return true
    },
    draw(g: Ctx, sim: Sim) {
      acts.watch(sim)
      if (save.quest <= OPEN) lair = false
      else if (!lair && (last !== OPEN || since() >= 0)) [lair, born, popped, up, been] = [true, last === OPEN ? clock() : -9, 0, up || last === OPEN, been && last !== OPEN]
      if (lair || save.quest <= OPEN) last = save.quest
      if (!names().length) return
      if (!held) arrange()
      if (gone && performance.now() - gone > 350) [up, gone, menu] = [false, 0, false]
      if (!open()) return panel(g, X, H - 10, 40, 14, UI.line, UI.panel), tri(g, X + 18, H - 7, 2)
      const w = body(), u = age()
      from = Math.max(0, Math.min(from, row.length - FIT))
      for (; popped < Math.min(names().length - +(names()[0] === PREY), u / POP + 1 | 0); popped++) sound('cork')
      spans().forEach(([n, sx, sw], i) => {
        const v = n === PREY ? 1 : clamp((u - late(i)) / RISE), dy = Math.round((v - 1) * 5), lit = n === tab() || n !== PREY && u < GLOW
        if (v <= 0) return
        g.globalAlpha = v
        box(g, sx, TY + dy, sw, 15, lit ? UI.gold : n === over ? UI.border : UI.line, UI.panel)
        text(g, n, sx + 5, TY + 11 + dy, lit ? UI.gold : n === over ? UI.text : UI.dim)
        g.globalAlpha = 1
      })
      box(g, opt(), TY, 15, 15, menu ? UI.gold : over === 'key' ? UI.border : UI.line, UI.panel)
      g.fillStyle = menu ? UI.gold : UI.text
      for (const dy of [4, 7, 10]) g.fillRect(opt() + 4, TY + dy, 7, 1)
      box(g, opt() + 17, TY, 15, 15, over === 'fold' ? UI.border : UI.line, UI.panel)
      tri(g, opt() + 22, TY + 6, 0)
      panel(g, X, BY, w, BODY + 6, UI.border, UI.night)
      if (tab() === PREY) prey.draw(g, X, BY)
      else row.slice(from, from + FIT).forEach((it, j) => {
        const sx = left() + j * STEP + 5 + (it.name === nudged ? shake(clock() - nudge, .24) : 0), c = bill(it.name), ok = afford(c), done = full(it.name), shut = short(it.name).length > 0
        box(g, sx, BY + 4, 17, 17, from + j === hot ? UI.gold : done ? UI.accent : ok ? UI.border : UI.line, UI.panel)
        g.globalAlpha = ok || done ? 1 : .4
        badge(g, it.name, sx + 2, BY + 6)
        g.globalAlpha = 1
        if (done) icon(g, 'tick', sx + 5, BY + 26, UI.accent)
        else if (shut) icon(g, 'lock', sx + 5, BY + 25, UI.faint)
        else if (c) text(g, brief(c), sx + 9, BY + 33, from + j === hot ? UI.gold : ok ? UI.text : UI.dim, 'c')
        if (ok && !shut && !level(it.name)) dot(g, sx + 14, BY + 3)
      })
      if (tab() !== PREY && from > 0) tri(g, X + 4, BY + 10, -1)
      if (tab() !== PREY && from + FIT < row.length) tri(g, X + w - 7, BY + 10, 1)
      if (acts.wide()) panel(g, X + w + 6, BY, acts.wide(), BODY + 6, UI.border, UI.night)
      acts.draw(g, sim, X + w + 6, BY)
    },
    tips(g: Ctx) {
      const u = age(), right = X + body() + acts.wide() + 10, it = row[hot], c = it && bill(it.name)
      acts.over(g)
      if (!open()) return
      if (u < DIM) {
        g.globalAlpha = clamp(Math.min(u / .4, (DIM - u) / .5)) * SEE
        g.fillStyle = UI.night
        for (const [x, y, w, h] of [[0, 0, W, TY - 6], [0, TY - 6, X - 4, H], [right, TY - 6, W, H]]) g.fillRect(x, y, w, h)
        g.globalAlpha = 1
      }
      if (tab() === PREY) prey.over(g)
      else if (it) upgradeCard(g, it, tab() === 'Anatomy', left() + (hot - from) * STEP + 14, TY - 4, c, afford(c), short(it.name).length ? needs(it.name) : '')
      if (!menu) return
      panel(g, px(), py(), wide(), tall(), UI.faint, UI.panel)
      if (lair) pick.draw(g, knob)
      frame(g, px() + 7, py() + tall() - 16, 11, 11, keep)
      if (save.keep) icon(g, 'tick', px() + 9, py() + tall() - 13, UI.text)
      text(g, KEEP, px() + 22, py() + tall() - 7, keep ? UI.gold : save.keep ? UI.text : UI.dim)
    },
  }
}
