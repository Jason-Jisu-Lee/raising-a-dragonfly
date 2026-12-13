import { sound } from '../../audio/player/sound'
import { clamp } from '../../core/math/clamp'
import { own, save, store } from '../../core/save/save'
import type { Ctx } from '../../core/screen/canvas'
import { CLAMP } from '../../data/dragonfly/fight'
import { MIST } from '../../data/game/mist'
import { BADGES } from '../../data/look/badges'
import { UI } from '../../data/look/palette'
import { ring } from '../../world/creatures/mist'
import type { Sim } from '../../world/hunt/sim'
import { hue } from '../lair/about'
import { badge } from '../parts/badge'
import { sweep } from '../parts/disc'
import { note } from '../parts/note'
import { box, panel } from '../parts/panel'
import { tiny } from '../text/tiny'
import { SPOT } from '../recall/button'
import { jig, now, PAD } from './plan'
import type { Zones } from './zones'

const NAMES = ['Clamp', 'Nectar Mist'], SLOTS = 4, SIZE = 30, STEP = SIZE + 2, WIDE = PAD * 2 + SLOTS * STEP - 2, TALL = PAD * 2 + SIZE, X = SPOT[0] + SPOT[2] + 4, TOP = SPOT[1] + SPOT[3] - 2 - SIZE - PAD, Y = TOP + PAD
const SAYS = [[NAMES[0], 'Inflicts x2 damage', `${CLAMP.cool}s cooldown`], [NAMES[1], 'A prey with mist gives x2 LB', `${MIST.cool}s cooldown`]]
const K = [22 / 13, 2], ends = (a: number[], k: number) => Math.round(SIZE / 2 - k * (Math.min(...a) + Math.max(...a) + 1) / 2), MID = NAMES.map((n, i) => [ends(BADGES[n].flatMap(r => [...r].flatMap((c, i) => c === '.' ? [] : [i])), K[i]), ends(BADGES[n].flatMap((r, j) => /[^.]/.test(r) ? [j] : []), K[i])])
const left = (i: number) => X + PAD + i * STEP

export function skills() {
  let sim: Sim | null = null, aim = false
  const no: number[] = [], balk = (i: number) => void (no[i] = now(), sound('tired'))
  const has = [() => own('clamp') > 0, () => own('mist') > 0 && !own('spray')]
  const cool = [() => clamp((sim!.herd.clamp - sim!.prey.now) / CLAMP.cool), () => Math.max(0, sim!.herd.mists - sim!.prey.now) / MIST.cool]
  const owns = (i: number) => !!sim && !!has[i]?.(), any = () => NAMES.some((_, i) => owns(i))
  const cast = (i: number) => {
    if (!sim || sim.away) return
    if (!owns(i)) return void (any() && i < SLOTS && balk(i))
    if (!i) return void (sim!.chomp() ? save.tips.includes('clamp') || (save.tips.push('clamp'), store()) : balk(0))
    if (cool[1]()) return balk(1)
    aim = !aim
    sound('tap')
  }
  return {
    cast,
    owns,
    watch: (live: Sim) => void (live !== sim && ([sim, aim] = [live, false])),
    press: (i: number) => owns(i) ? cast(i) : balk(i),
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
      if (!any()) return []
      z.add('slots', X, TOP, WIDE, TALL)
      panel(g, X, TOP, WIDE, TALL, UI.border, UI.night)
      for (let i = 0; i < SLOTS; i++) {
        const x = left(i) + jig(no[i]), y = Y, on = owns(i), part = on ? cool[i]() : 0
        z.add('slot:' + i, left(i), y, SIZE, SIZE)
        box(g, x, y, SIZE, SIZE, i === 1 && aim ? UI.gold : !on ? UI.line : hot === 'slot:' + i ? UI.text : UI.border, UI.panel)
        if (on) {
          g.globalAlpha = part ? .45 : 1
          badge(g, NAMES[i], x + MID[i][0], y + MID[i][1], K[i])
          g.globalAlpha = 1
          if (part) sweep(g, x + SIZE / 2, y + SIZE / 2, SIZE / 2 - 1, 1, UI.text, 1 - part, false)
        }
        g.fillStyle = UI.night
        g.fillRect(x + 1, y + 1, 6, 8)
        tiny(g, String(i + 1), x + 2, y + 2, on && !part ? UI.text : UI.dim)
      }
      return [X, TOP, WIDE, TALL]
    },
    over(g: Ctx, hot: string, mx: number, my: number) {
      const i = hot.startsWith('slot:') ? +hot.slice(5) : -1
      if (aim) ring(g, mx, my, now(), MIST.reach)
      else if (owns(i)) note(g, SAYS[i], left(i), TOP - 3, false, true, undefined, true, hue(NAMES[i]))
    },
  }
}
