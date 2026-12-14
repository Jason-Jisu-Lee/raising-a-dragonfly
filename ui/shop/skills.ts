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
import { jig, now, PAD } from './plan'
import { retreat } from './retreat'
import type { Zones } from './zones'

const NAMES = ['Clamp', 'Nectar Mist'], SLOTS = 4, SIZE = 30, STEP = SIZE + 2, TALL = PAD * 2 + SIZE, X = SPOT[0] + SPOT[2] + 4, TOP = SPOT[1] + SPOT[3] - 2 - SIZE - PAD, Y = TOP + PAD
const SAYS = [[NAMES[0], 'Inflicts x2 damage', `${CLAMP.cool}s cooldown`], [NAMES[1], 'A prey with mist gives x2 LB', `${MIST.cool}s cooldown`]]
const K = [22 / 13, 2], ends = (a: number[], k: number) => Math.round(SIZE / 2 - k * (Math.min(...a) + Math.max(...a) + 1) / 2), MID = NAMES.map((n, i) => [ends(BADGES[n].flatMap(r => [...r].flatMap((c, i) => c === '.' ? [] : [i])), K[i]), ends(BADGES[n].flatMap((r, j) => /[^.]/.test(r) ? [j] : []), K[i])])
const left = (i: number) => X + PAD + i * STEP, PX = Math.round(left(SLOTS) + SIZE / 2 - (width(U.press) + 15) / 2), PY = Y + SIZE / 2 - 28

export const FIVE = [left(SLOTS), Y, SIZE, SIZE]

export function skills() {
  let sim: Sim | null = null, aim = false, mouse = false
  const no: number[] = [], balk = (i: number) => void (no[i] = now(), sound('tired'))
  const has = [() => own('clamp') > 0, () => own('mist') > 0 && !own('spray')]
  const cool = [() => clamp((sim!.herd.clamp - sim!.prey.now) / CLAMP.cool), () => Math.max(0, sim!.herd.mists - sim!.prey.now) / MIST.cool]
  const owns = (i: number) => !!sim && (i === SLOTS ? save.tips.includes('being') || G.eye >= U.card : !!has[i]?.()), any = () => NAMES.some((_, i) => owns(i))
  const cast = (i: number, m = false) => {
    if (!sim || sim.away) return
    if (!owns(i)) return void (any() && i < SLOTS && balk(i))
    if (i === SLOTS) return void (G.here ? balk(i) : G.flee < 0 && ([G.flee, mouse] = [0, m], sound('tap')))
    if (!i) return void (sim!.chomp() ? save.tips.includes('clamp') || (save.tips.push('clamp'), store()) : balk(0))
    if (cool[1]()) return balk(1)
    aim = !aim
    sound('tap')
  }
  return {
    cast,
    owns,
    watch: (live: Sim) => void (live !== sim && ([sim, aim] = [live, false])),
    press: (i: number) => owns(i) ? cast(i, true) : balk(i),
    lift: (m: boolean) => void (G.flee >= 0 && mouse === m && (G.flee = -1)),
    spot: () => [left(0) + SIZE / 2, Y + SIZE / 2],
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
      if (!has[1]()) aim = false
      if (!any() && !owns(SLOTS)) return []
      const n = SLOTS + +owns(SLOTS), wide = PAD * 2 + n * STEP - 2
      z.add('slots', X, TOP, wide, TALL)
      panel(g, X, TOP, wide, TALL, UI.border, UI.night)
      for (let i = 0; i < n; i++) {
        const x = left(i) + jig(no[i]), y = Y, five = i === SLOTS, on = five ? !G.here && !sim!.away : owns(i), part = on && !five ? cool[i]() : 0
        z.add('slot:' + i, left(i), y, SIZE, SIZE)
        box(g, x, y, SIZE, SIZE, i === 1 && aim || five && G.flee >= 0 ? UI.gold : !on ? UI.line : hot === 'slot:' + i ? UI.text : UI.border, UI.panel)
        if (five) retreat(g, x + SIZE / 2, y + SIZE / 2, on)
        else if (on) {
          g.globalAlpha = part ? .45 : 1
          badge(g, NAMES[i], x + MID[i][0], y + MID[i][1], K[i])
          g.globalAlpha = 1
          if (part) sweep(g, x + SIZE / 2, y + SIZE / 2, SIZE / 2 - 1, 1, UI.text, 1 - part, false)
        }
        g.fillStyle = UI.night
        g.fillRect(x + 1, y + 1, 6, 8)
        tiny(g, String(i + 1), x + 2, y + 2, on && !part ? UI.text : UI.dim)
      }
      return [X, TOP, wide, TALL]
    },
    over(g: Ctx, hot: string, mx: number, my: number) {
      const i = hot.startsWith('slot:') ? +hot.slice(5) : -1
      if (save.tips.includes('being') && !save.tips.includes('retreat') && G.eye >= 0 && !G.here && sim && !sim.away) text(g, U.press, PX, PY, UI.text, undefined, UI.panel), key(g, PX + width(U.press) + 4, PY - 9, '5', G.flee >= 0)
      if (aim) ring(g, mx, my, now(), MIST.reach)
      else if (i === SLOTS) note(g, U.tip, left(i), TOP - 3, false, true, undefined, true)
      else if (owns(i)) note(g, SAYS[i], left(i), TOP - 3, false, true, undefined, true, hue(NAMES[i]))
    },
  }
}
