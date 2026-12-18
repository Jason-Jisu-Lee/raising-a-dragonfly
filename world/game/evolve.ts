import { clamp } from '../../core/math/clamp'
import { shed } from '../../core/save/shed'
import { progress, save, wipe } from '../../core/save/save'
import { gate } from '../../core/save/wild'
import type { Ctx } from '../../core/screen/canvas'
import { EVOLVE as E } from '../../data/game/evolve'
import { H, W } from '../../data/look/screen'
import { story } from '../../ui/parts/story'
import { evo, herald } from './notices'
import { restart, run } from './run'
import { G } from './state'

let t = -1
const words = story(E.words, () => {
  t = -1
  run.sim.away = true
  G.dusk = 1
  shed()
  evo.open(i => i === 0 ? (wipe(), restart(), Object.assign(G, { fade: 1, dusk: 0 })) : herald(() => (save.evolved++, progress('evolve'), restart(true, false, undefined, i && gate(2)))))
}, 0, 0, E.page)

export const rise = {
  on: () => t >= 0,
  dark: () => words.on(),
  hud: () => t < 0 ? 1 : 1 - clamp(t / E.gone),
  begin: () => void (t = 0),
  next: () => words.next(),
  update(dt: number) {
    words.update(dt)
    if (t < 0 || words.on() || (t += dt) < E.gone + E.fade) return
    words.begin()
  },
  draw(g: Ctx) {
    if (t < 0) return
    g.globalAlpha = clamp((t - E.gone) / E.fade)
    g.fillStyle = '#000'
    g.fillRect(0, 0, W, H)
    g.globalAlpha = 1
    words.draw(g)
  },
}
