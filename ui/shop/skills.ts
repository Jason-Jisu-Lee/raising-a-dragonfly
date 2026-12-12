import { sound } from '../../audio/player/sound'
import { clamp } from '../../core/math/clamp'
import { shake } from '../../core/math/shake'
import { own, save, store } from '../../core/save/save'
import type { Ctx } from '../../core/screen/canvas'
import { CLAMP } from '../../data/dragonfly/fight'
import { MIST } from '../../data/game/mist'
import { UI } from '../../data/look/palette'
import { ring } from '../../world/creatures/mist'
import type { Sim } from '../../world/hunt/sim'
import { badge } from '../parts/badge'
import { sweep } from '../parts/disc'
import { note } from '../parts/note'
import { box } from '../parts/panel'
import { tiny } from '../text/tiny'
import { width } from '../text/text'

const NAMES = ['Clamp', 'Nectar Mist'], SLOTS = 4, SIZE = 30, STEP = 34, JIG = .24
const SAYS = [[NAMES[0], 'Inflicts x2 damage', `${CLAMP.cool} seconds cooldown`], [NAMES[1], 'A prey with mist gives x2 LB', `${MIST.cool} seconds cooldown`]]

export function skills() {
  let sim: Sim | null = null, aim = false, hot = -1, mx = -1, my = -1, x0 = -99, y0 = 0
  const no = [-9, -9], clock = () => performance.now() / 1000, balk = (i: number) => void (no[i] = clock(), sound('tired'))
  const has = [() => own('clamp') > 0, () => own('mist') > 0 && !own('spray')]
  const cool = [() => clamp((sim!.herd.clamp - sim!.prey.now) / CLAMP.cool), () => Math.max(0, sim!.herd.mists - sim!.prey.now) / MIST.cool]
  const owns = (i: number) => !!sim && !!has[i]?.(), any = () => NAMES.some((_, i) => owns(i))
  const at = (x: number, y: number) => y >= y0 && y < y0 + SIZE && x >= x0 && (x - x0) % STEP < SIZE && owns((x - x0) / STEP | 0) ? (x - x0) / STEP | 0 : -1
  const cast = (i: number) => {
    if (!owns(i) || sim!.away) return
    if (!i) return void (sim!.chomp() ? save.tips.includes('clamp') || (save.tips.push('clamp'), store()) : balk(0))
    if (cool[1]()) return balk(1)
    aim = !aim
    sound('tap')
  }
  const watch = (now: Sim) => void (now !== sim && ([sim, aim] = [now, false]))
  return {
    cast,
    watch,
    spot: () => [x0 + SIZE / 2, y0 + SIZE / 2],
    wide: () => any() ? SLOTS * STEP - STEP + SIZE + 12 : 0,
    cancel() {
      const was = aim
      aim = false
      return was
    },
    hover(x: number, y: number, shown: boolean) {
      const was = hot
      ;[mx, my, hot] = [x, y, shown ? at(x, y) : -1]
      if (hot >= 0 && hot !== was) sound('tap')
    },
    click(x: number, y: number) {
      const i = at(x, y)
      if (i >= 0) cast(i)
      return i >= 0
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
    draw(g: Ctx, now: Sim, x: number, y: number) {
      watch(now)
      if (!has[1]()) aim = false
      ;[x0, y0] = [x + 6, y + 6]
      if (any()) for (let i = 0; i < SLOTS; i++) {
        const sx = x0 + i * STEP + shake(clock() - (no[i] ?? -9), JIG), on = owns(i), part = on ? cool[i]() : 0
        box(g, sx, y0, SIZE, SIZE, i === 1 && aim ? UI.gold : !on ? UI.line : hot === i ? UI.text : UI.border, UI.panel)
        if (on) {
          g.globalAlpha = part ? .45 : 1
          badge(g, NAMES[i], sx + 2, y0 + 2, 2)
          g.globalAlpha = 1
          if (part) sweep(g, sx + SIZE / 2, y0 + SIZE / 2, SIZE / 2 - 1, 1, UI.text, 1 - part, false)
        }
        g.fillStyle = UI.night
        g.fillRect(sx + 1, y0 + 1, 6, 8)
        tiny(g, String(i + 1), sx + 2, y0 + 2, on && !part ? UI.text : UI.dim)
      }
    },
    over(g: Ctx) {
      if (aim) ring(g, mx, my, performance.now() / 1000, MIST.reach)
      else if (hot >= 0) note(g, SAYS[hot], x0 + hot * STEP + (SIZE - Math.max(...SAYS[hot].map(width)) - 10) / 2, y0 - 4, false, true)
    },
  }
}
