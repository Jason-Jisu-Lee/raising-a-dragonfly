import { sound } from '../../audio/player/sound'
import { clamp } from '../../core/math/clamp'
import { own, save, store } from '../../core/save/save'
import type { Ctx } from '../../core/screen/canvas'
import { CLAMP } from '../../data/dragonfly/fight'
import { MIST } from '../../data/game/mist'
import { UNKNOWN as U } from '../../data/game/unknown'
import { BADGES } from '../../data/look/badges'
import { UI } from '../../data/look/palette'
import { ring } from '../../world/creatures/mist'
import { G } from '../../world/game/state'
import type { Sim } from '../../world/hunt/sim'
import { hue } from '../lair/about'
import { badge } from '../parts/badge'
import { sweep } from '../parts/disc'
import { key } from '../parts/key'
import { note } from '../parts/note'
import { box, panel } from '../parts/panel'
import { text, width } from '../text/text'
import { tiny } from '../text/tiny'
import { SPOT } from '../recall/button'
import { banner, emblem, lit, SHOW } from './active'
import { jig, now, PAD } from './plan'
import { retreat } from './retreat'
import type { Zones } from './zones'

const NAMES = ['Clamp', 'Nectar Mist', 'Standby', 'Retreat'], HOME = [0, 1, 1, 4], R = 3, IDLE = 2, N = 5, SIZE = 30, STEP = SIZE + 2, TALL = PAD * 2 + SIZE, X = SPOT[0] + SPOT[2] + 4, TOP = SPOT[1] + SPOT[3] - 2 - SIZE - PAD, Y = TOP + PAD, WIDE = PAD * 2 + N * STEP - 2, BUDGE = 3
const SAYS = [[NAMES[0], 'Inflicts x2 damage', `${CLAMP.cool}s cooldown`], [NAMES[1], 'A prey with mist gives x2 LB', `${MIST.cool}s cooldown`], [NAMES[2], 'Dragonflies rest and pick no new prey', 'Press again to end']]
const K = [22 / 13, 2, 2], ends = (a: number[], k: number) => Math.round(SIZE / 2 - k * (Math.min(...a) + Math.max(...a) + 1) / 2), MID = NAMES.slice(0, R).map((n, i) => [ends(BADGES[n].flatMap(r => [...r].flatMap((c, i) => c === '.' ? [] : [i])), K[i]), ends(BADGES[n].flatMap((r, j) => /[^.]/.test(r) ? [j] : []), K[i])])
const left = (i: number) => X + PAD + i * STEP, slot = (hot: string) => hot.startsWith('slot:') ? +hot.slice(5) : -1
const HAS = [() => own('clamp') > 0 && !own('autoclamp'), () => own('mist') > 0 && !own('spray'), () => own('standby') > 0, () => save.tips.includes('being') || G.eye >= U.card]

function seats() {
  const at: number[] = Array(N).fill(-1), live = HAS.flatMap((has, id) => has() ? [id] : [])
  for (const id of live) {
    const s = save.seat[NAMES[id]]
    if (s !== undefined && at[s] < 0) at[s] = id
  }
  for (const id of live) if (!at.includes(id)) at[save.seat[NAMES[id]] = at[HOME[id]] < 0 ? HOME[id] : at.indexOf(-1)] = id
  return at
}

export const back = () => String(seats().indexOf(R) + 1)
export const FIVE = () => [left(seats().indexOf(R)), Y, SIZE, SIZE]

function art(g: Ctx, id: number, x: number, y: number, on: boolean) {
  if (id === R) retreat(g, x + SIZE / 2, y + SIZE / 2, on)
  else if (id === IDLE && SHOW.icon) emblem(g, x, y, SIZE)
  else badge(g, NAMES[id], x + MID[id][0], y + MID[id][1], K[id])
}

export function skills() {
  let sim: Sim | null = null, aim = false, mouse = false, drag: { i: number; id: number; x: number; y: number; moved: boolean } | null = null
  const no: number[] = [], balk = (i: number) => void (no[i] = now(), sound('tired'))
  const cool = [() => clamp((sim!.herd.clamp - sim!.prey.now) / CLAMP.cool), () => Math.max(0, sim!.herd.mists - sim!.prey.now) / MIST.cool, () => 0]
  const any = () => !!sim && seats().some(id => id >= 0), owns = (i: number) => any() && seats()[i] >= 0
  const cast = (i: number, m = false) => {
    if (!sim || sim.away || i >= N) return
    const id = seats()[i]
    if (id < 0) return void (any() && balk(i))
    if (id === R) return void (G.here ? balk(i) : G.flee < 0 && ([G.flee, mouse] = [0, m], sound('tap')))
    if (!id) return void (sim.chomp() ? save.tips.includes('clamp') || (save.tips.push('clamp'), store()) : balk(i))
    if (id === IDLE) return void (sim.herd.idle = !sim.herd.idle, SHOW.from = now(), sound('tap'))
    if (cool[1]()) return balk(i)
    aim = !aim
    sound('tap')
  }
  const glow = (id: number) => id === IDLE && !!SHOW.slot && SHOW.on && sim!.herd.idle
  const lift = (m: boolean) => void (G.flee >= 0 && mouse === m && (G.flee = -1))
  return {
    cast,
    owns,
    lift,
    watch: (live: Sim) => void (live !== sim && ([sim, aim] = [live, false])),
    press(i: number, x: number, y: number) {
      if (!owns(i)) return balk(i)
      drag = { i, id: seats()[i], x, y, moved: false }
      if (drag.id === R) cast(i, true)
    },
    move(hot: string, x: number, y: number) {
      if (drag && !drag.moved && Math.hypot(x - drag.x, y - drag.y) > BUDGE) drag.moved = true, lift(true)
      if (hot !== 'slot:' + seats().indexOf(R)) lift(true)
    },
    up(hot: string) {
      lift(true)
      if (!drag) return
      const { i, id, moved } = drag, t = slot(hot), at = seats()
      drag = null
      if (!moved) return void (id !== R && cast(i, true))
      if (t < 0 || t === i) return
      save.seat[NAMES[id]] = t
      if (at[t] >= 0) save.seat[NAMES[at[t]]] = i
      store()
      sound('tap')
    },
    spot: () => [left(seats().indexOf(0)) + SIZE / 2, Y + SIZE / 2, seats().indexOf(0) + 1],
    cancel() {
      const was = aim
      aim = false
      return was
    },
    place(x: number, y: number, b: number) {
      if (!aim) return false
      aim = false
      if (b === 2) return true
      sim!.prey.fog(x, y)
      sim!.herd.mists = sim!.prey.now + MIST.cool
      sound('mist')
      return true
    },
    draw(g: Ctx, z: Zones, hot: string) {
      if (!HAS[1]()) aim = false
      if (!any()) return []
      const at = seats(), lift = drag?.moved ? drag.i : -1
      z.add('slots', X, TOP, WIDE, TALL)
      panel(g, X, TOP, WIDE, TALL, UI.border, UI.night)
      for (let i = 0; i < N; i++) {
        const x = left(i) + jig(no[i]), y = Y, id = at[i], five = id === R, on = five ? !G.here && !sim!.away : id >= 0, part = on && !five ? cool[id]() : 0
        z.add('slot:' + i, left(i), y, SIZE, SIZE)
        if (glow(id) && i !== lift) continue
        box(g, x, y, SIZE, SIZE, id === 1 && aim || five && G.flee >= 0 || id === IDLE && sim!.herd.idle && SHOW.on ? UI.gold : !on ? UI.line : hot === 'slot:' + i ? UI.text : UI.border, UI.panel)
        if (id >= 0 && i !== lift) {
          g.globalAlpha = part ? .45 : 1
          art(g, id, x, y, on)
          g.globalAlpha = 1
          if (part) sweep(g, x + SIZE / 2, y + SIZE / 2, SIZE / 2 - 1, 1, UI.text, 1 - part, false)
        }
        g.fillStyle = UI.night
        g.fillRect(x + 1, y + 1, 6, 8)
        tiny(g, String(i + 1), x + 2, y + 2, on && !part ? UI.text : UI.dim)
      }
      return [X, TOP, WIDE, TALL]
    },
    shine(g: Ctx) {
      const i = any() ? seats().findIndex(glow) : -1
      if (sim?.herd.idle && SHOW.on && SHOW.crew === 3) banner(g, X, TOP)
      if (i < 0 || drag?.moved && drag.i === i) return
      tiny(g, String(i + 1), left(i) + 2, lit(g, left(i), Y, SIZE) + 2, UI.text)
    },
    over(g: Ctx, hot: string, mx: number, my: number) {
      const i = slot(hot), id = i >= 0 ? seats()[i] : -1, r = seats().indexOf(R)
      if (drag?.moved) return void (g.globalAlpha = .8, art(g, drag.id, mx - SIZE / 2, my - SIZE / 2, true), g.globalAlpha = 1)
      if (r >= 0 && save.tips.includes('being') && !save.tips.includes('retreat') && G.eye >= 0 && !G.here && sim && !sim.away) {
        const px = Math.round(left(r) + SIZE / 2 - (width(U.press) + 15) / 2), py = Y + SIZE / 2 - 28
        text(g, U.press, px, py, UI.text, undefined, UI.panel), key(g, px + width(U.press) + 4, py - 9, String(r + 1), G.flee >= 0)
      }
      if (aim) ring(g, mx, my, now(), MIST.reach)
      else if (id === R) note(g, U.tip, left(i), TOP - 3, false, true, undefined, true)
      else if (id >= 0) note(g, SAYS[id], left(i), TOP - 3, false, true, undefined, true, hue(NAMES[id]))
    },
  }
}
