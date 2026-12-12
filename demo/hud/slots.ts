import { sound } from '../../audio/player/sound'
import { clamp } from '../../core/math/clamp'
import { own } from '../../core/save/save'
import type { Ctx } from '../../core/screen/canvas'
import { CLAMP } from '../../data/dragonfly/fight'
import { MIST } from '../../data/game/mist'
import { UI } from '../../data/look/palette'
import { badge } from '../../ui/parts/badge'
import { sweep } from '../../ui/parts/disc'
import { note } from '../../ui/parts/note'
import { box } from '../../ui/parts/panel'
import { tiny } from '../../ui/text/tiny'
import { width } from '../../ui/text/text'
import { ring } from '../../world/creatures/mist'
import { sim } from './field'
import { jig, now, st, zone } from './kit'

const NAMES = ['Clamp', 'Nectar Mist'], SIZE = 30
const SAYS = [[NAMES[0], 'Inflicts x2 damage', `${CLAMP.cool} seconds cooldown`], [NAMES[1], 'A prey with mist gives x2 LB', `${MIST.cool} seconds cooldown`]]
const owns = (i: number) => [own('clamp') > 0, own('mist') > 0 && !own('spray')][i] ?? false
const cool = (i: number) => i ? Math.max(0, sim.herd.mists - sim.prey.now) / MIST.cool : clamp((sim.herd.clamp - sim.prey.now) / CLAMP.cool)

export function cast(i: number) {
  if (!owns(i)) return
  if (cool(i)) return void (Object.assign(st, { jig: 'slot:' + i, at: now() }), sound('tired'))
  if (i) return void (st.aim = !st.aim, sound('tap'))
  if (!sim.chomp()) sim.herd.clamp = sim.prey.now + CLAMP.cool
}

export function mist(x: number, y: number, b: number) {
  st.aim = false
  if (b === 2) return
  sim.prey.fog(x, y)
  sim.herd.mists = sim.prey.now + MIST.cool
  sound('mist')
}

export function slots(g: Ctx, spots: number[][], hot: string, tip: (x: number, y: number, w: number) => [number, number]) {
  spots.forEach(([x0, y], i) => {
    const x = x0 + jig('slot:' + i), on = owns(i), part = on ? cool(i) : 0
    if (on) zone('slot:' + i, x0, y, SIZE, SIZE)
    box(g, x, y, SIZE, SIZE, i === 1 && st.aim ? UI.gold : !on ? UI.line : hot === 'slot:' + i ? UI.text : UI.border, UI.panel)
    if (on) {
      g.globalAlpha = part ? .45 : 1
      badge(g, NAMES[i], x + 2, y + 2, 2)
      g.globalAlpha = 1
      if (part) sweep(g, x + SIZE / 2, y + SIZE / 2, SIZE / 2 - 1, 1, UI.text, 1 - part, false)
    }
    g.fillStyle = UI.night
    g.fillRect(x + 1, y + 1, 6, 8)
    tiny(g, String(i + 1), x + 2, y + 2, on && !part ? UI.text : UI.dim)
    if (hot === 'slot:' + i && !st.aim) st.later.push(to => note(to, SAYS[i], ...tip(x0, y, Math.max(...SAYS[i].map(width)) + 10)))
  })
  if (st.aim) st.later.push(to => ring(to, st.mx, st.my, now(), MIST.reach))
}
