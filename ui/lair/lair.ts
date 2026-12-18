import { sound } from '../../audio/player/sound'
import { shake } from '../../core/math/shake'
import { afford, buy, level, price, progress, save, store } from '../../core/save/save'
import type { Ctx } from '../../core/screen/canvas'
import { FOREST, UI } from '../../data/look/palette'
import { H, W } from '../../data/look/screen'
import { FIRST, GOALS, LESSON, SLIDE, SPECIAL } from '../../data/lair/open'
import { brackets, pulse } from '../parts/brackets'
import { dot } from '../parts/dot'
import { frame } from '../parts/frame'
import { icon } from '../parts/icons'
import { caps } from '../parts/more/caps'
import { note } from '../parts/note'
import { side as turn } from '../parts/side'
import { text, width } from '../text/text'
import { about, words, type Word } from './about'
import { emblem } from './emblem'
import { noted, novel, spot } from './fresh'
import { head, RULES } from './head'
import { rite } from './molting/moment'
import { CH, CW, NAME, row } from './row'
import { early as fresh, freeze, full, listed, needs, seen, short, veiled as hid } from './rules'
import { moves, skill } from './skill'
import { sorter } from './sort'
import { stats, sways, WIDE } from './stats'

const L = 32, R = W - L, LX = RULES[0] + 16, PY = 24, TOP = 64, ROWS = 11, SIDE = RULES[1] + 16, TX = 42, TY = 86, TP = 24, BW = 96, BH = 20, BY = H - 48, SEE = .84
const SECRET = 'Pink: hidden from players', TITLES = ['Lair', 'Evolution'], LOOK = .1, SPAN = ROWS * PY - PY + CH, SY = 14
const WARN = ['You must fully return to the Lair to buy', 'Please return to the game and hold the Lair button to fully return to the Lair'], STAY = 1.5, FADE = 3, PATIENCE = 2, DWELL = .25, TRAIL = .06, LEAN = .5

export function lairScreen(peek = import.meta.env.DEV) {
  let shown = false, look = false, tries = 0, warned = -9, held = false, pin = false, eyed = 0, nudged = -1, nudge = -9, slid = -9, side = 0, tab = 0, top = 0, hot = -1, read = -1, px = -1, py = -1, trail = [-1, -1, -1, -1, -9], aim = false, tip: Word | undefined, over = -1, knob = -1, go = false, led = false, freed = -9, miss = -9, pass = 0, then: (() => void) | undefined
  const kept = <T>(make: (i: number) => T) => {
    let at = -1, of = 0, v: T
    return (i = 0) => at === pass && of === i ? v : (at = pass, of = i, v = make(i))
  }
  const table = stats(SIDE + (R - SIDE - WIDE >> 1), 44), shelf = sorter(LX, LX + CW, SY, 'thrift'), body = () => tabs()[tab].name === 'Anatomy' && sways(items()[read]?.name), born = () => tabs()[tab].name === 'Instinct'
  const early = () => fresh(side), veiled = (name: string) => hid(side, name), tabs = kept(() => listed(side, peek)), known = (it?: { name: string; tier: number }) => seen(side, tabs()[tab].name, it)
  const bill = (it?: { name: string; tier: number }) => it && known(it) && !short(it.name).length ? price(it.name) : undefined
  const rank = () => [true, false].flatMap(k => tabs()[tab].items.filter(it => known(it) === k && (k || peek) && (save.all || !full(it.name)))
    .sort((a, b) => save.thrift && (bill(a) ?? Infinity) - (bill(b) ?? Infinity) || 0))
  let list: ReturnType<typeof rank> = []
  const items = () => list, arrange = () => void (pass++, list = rank())
  const room = () => Math.max(0, items().length - ROWS)
  const cell = (i: number) => [LX, TOP + (i - top) * PY], shows = (i: number) => i >= top && i < top + ROWS
  const cost = (i: number) => bill(items()[i]), can = (i: number) => afford(cost(i))
  const inside = (x: number, y: number, bx: number, by: number, w: number, h: number) => x >= bx && x < bx + w && y >= by && y < by + h
  const clock = () => performance.now() / 1000, jig = (at: number) => shake(clock() - at, .24), slot = (i: number) => [L - 2, TY + i * TP - 13, RULES[0] - L - 2, 20]
  const skim = () => side || tabs()[tab].items.forEach(it => noted(it.name))
  const pick = (t: number) => (t === tab || skim(), [tab, top, hot, read] = [t, 0, -1, -1], arrange())
  const keyword = kept(i => words(items()[i], SIDE, R - SIDE))
  const settle = () => {
    read = hot >= 0 ? read !== hot && aim && keyword(read).length && clock() - eyed < DWELL ? read : hot : px >= LX && keyword(read).length ? read : -1
    tip = keyword(read).find(w => inside(px, py, w[0], w[1], w[2], w[3]))
  }
  const must = () => {
    if (early()) for (const [where, name] of LESSON) if (!level(name) && afford(price(name)))
      return tabs()[tab].name === where ? [...cell(items().findIndex(it => it.name === name)), CW, CH] : slot(tabs().findIndex(t => t.name === where))
  }
  const spent = () => early() && !Object.values(FIRST).flat().some(name => afford(price(name)))
  const shut = () => {
    skim()
    shown = false
    if (!side) spot()
    freeze(false)
    then?.()
  }
  return {
    shown: () => shown,
    viewing: () => shown && look,
    open(s: number, done?: () => void, view = false) {
      if (shown) skim()
      ;[shown, look, tries, warned, side, tab, top, hot, read, led, freed, miss, then] = [true, view, 0, -9, s, 0, 0, -1, -1, false, -9, -9, done]
      freeze(view)
      arrange()
      if (!s) spot()
    },
    roll(d: number) {
      pass++
      top = Math.max(0, Math.min(room(), top + d))
      return room() > 0
    },
    hover(x: number, y: number) {
      pass++
      const was = hot, m = must()
      hot = items().findIndex((_, i) => shows(i) && inside(x, y, cell(i)[0], cell(i)[1], CW, CH))
      held = !!m && !inside(x, y, m[0], m[1], m[2], m[3])
      ;[px, py] = [x, y]
      if (clock() - trail[4] > TRAIL) trail = [trail[2], trail[3], x, y, clock()]
      if (held) x = y = -1
      if (hot !== was) [eyed, aim] = [clock(), px - trail[0] > Math.abs(py - trail[1]) * LEAN]
      settle()
      if (hot >= 0 && hot !== was) sound('tap')
      if (hot >= 0 && !side && clock() - eyed >= LOOK) noted(items()[hot].name)
      pin = hot >= 0 && inside(x, y, cell(hot)[0] + CW - 15, cell(hot)[1] + 3, 11, 11)
      const [tabbed, gone, turned] = [over, go, knob]
      over = tabs().findIndex((_, i) => inside(x, y, ...slot(i) as [number, number, number, number]))
      go = inside(x, y, R - BW, BY, BW, BH)
      knob = shelf.at(x, y)
      if (over >= 0 && over !== tabbed || go && !gone || shelf.live(knob) && knob !== turned) sound('hover')
      table.hover(body() ? x : -1, y)
      return go || over >= 0 || shelf.live(knob) || !held && can(hot)
    },
    click() {
      pass++
      if (over >= 0) pick(over)
      else if (shelf.live(knob)) shelf.flip(knob), arrange(), [top, hot, read] = [Math.min(top, room()), -1, -1]
      else if (look && hot >= 0) [tries, warned] = [tries + 1, clock()], sound('tired')
      else if (hot >= 0 && clock() - slid < SLIDE) return
      else if (hot >= 0 && !held && short(items()[hot].name).length) [nudged, nudge] = [hot, clock()], sound('tired')
      else if (hot >= 0 && !held && !can(hot)) (items()[hot].off || cost(hot) !== undefined) && ([nudged, nudge] = [hot, clock()], sound('tired'))
      else if (hot >= 0 && !held) {
        const name = items()[hot].name
        buy(name), side || (noted(name), spot()), sound('buy'), progress(GOALS[name] ?? '', true), store()
        if (SPECIAL.includes(name)) rite.start(cell(hot)[0] + 11, cell(hot)[1] + 8), hot = -1
        if (!save.all && full(name)) arrange(), [top, hot, read, slid] = [Math.min(top, room()), -1, -1, clock()]
      } else if (go) shut()
      else if (must()) miss = clock()
    },
    key(k: string) {
      pass++
      if (must()) return true
      const d = turn(k) || +(k === 'ArrowDown') - +(k === 'ArrowUp')
      if (d) pick((tab + d + tabs().length) % tabs().length)
      else if (k === 'Escape' || k === 'Enter' || k === ' ') shut()
      return true
    },
    draw(g: Ctx) {
      if (!shown) return
      pass++
      settle()
      const it = items()[read], on = items()[hot], mark = emblem()
      g.globalAlpha = SEE
      g.fillStyle = UI.night
      g.fillRect(0, 0, W, H)
      g.globalAlpha = 1
      if (born() || moves(it?.name)) skill(g, it?.name)
      else if (body()) table.draw(g, it?.name)
      else g.drawImage(mark, SIDE + (R - SIDE - mark.width >> 1), -20)
      head(g, TITLES[side], side)
      tabs().forEach((c, i) => {
        const y = TY + i * TP
        text(g, c.name, TX, y, veiled(c.name) ? FOREST.pink : i === tab ? UI.text : i === over ? UI.border : UI.dim)
        g.fillStyle = UI.gold
        if (i === tab) g.fillRect(L, y - 10, 2, 14)
        if (!side && i !== tab && c.items.some(it => novel(it.name))) dot(g, TX + width(c.name) + 2, y - 10)
      })
      for (let j = listed(side, true).length - tabs().length; j--;) icon(g, 'lock', TX, TY + (tabs().length + j) * TP - 8, UI.faint)
      shelf.draw(g, knob)
      items().forEach((it, i) => {
        if (!shows(i)) return
        const shut = known(it) && short(it.name).length > 0
        row(g, it, ...cell(i) as [number, number], i === hot && !held && !shut, known(it), cost(i), can(i), shut, i === nudged ? jig(nudge) : 0)
        if (!side && novel(it.name)) text(g, 'New', cell(i)[0] + NAME + 5 + width(it.name), cell(i)[1] + 12, UI.gold)
      })
      if (room()) caps(g, LX, TOP, CW + 8, SPAN, top * PY, SPAN + room() * PY)
      if (it) about(g, it, SIDE, R - SIDE, born() && level(it.name) > 0, short(it.name).length ? needs(it.name) : '', px, py)
      if (tip) note(g, tip[5].split('\n'), Math.min(tip[0] - 3, W - Math.max(...tip[5].split('\n').map(width)) - 14), tip[4], false, false, undefined, true)
      if (pin && on && short(on.name).length) note(g, [needs(on.name)], cell(hot)[0] + CW, cell(hot)[1] + CH + 2, true)
      if (body()) table.tip(g)
      if (tabs().some(t => veiled(t.name))) text(g, SECRET, LX, H - 14, FOREST.pink)
      const m = must(), t = clock(), near = pulse(t), back = [R - BW, BY, BW, BH]
      if (m) brackets(g, m, near, jig(miss))
      else if (led) freed = t
      led = !!m
      if (spent()) brackets(g, back, near)
      else if (t - freed < .9 && (t - freed) % .3 < .18) for (const r of [slot(tabs().findIndex((c, i) => i !== tab && !veiled(c.name))), back]) brackets(g, r, 2)
      frame(g, R - BW, BY, BW, BH, go)
      text(g, side ? 'Start' : look ? 'Continue' : 'Return', R - BW / 2, BY + 14, go ? UI.gold : UI.text, 'c')
      const fade = 1 - Math.max(0, t - warned - STAY) / (FADE - STAY)
      if (fade <= 0) return
      g.globalAlpha = fade
      text(g, WARN[+(tries > PATIENCE)], W / 2, H - 12, UI.foe, 'c', UI.panel)
      g.globalAlpha = 1
    },
  }
}
