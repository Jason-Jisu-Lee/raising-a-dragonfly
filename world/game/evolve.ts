import { clamp } from '../../core/math/clamp'
import { shed } from '../../core/save/shed'
import { progress } from '../../core/save/save'
import type { Ctx } from '../../core/screen/canvas'
import { EVOLVE as E } from '../../data/game/evolve'
import { H, W } from '../../data/look/screen'
import { story } from '../../ui/parts/story'
import { herald, lair } from './notices'
import { restart, run } from './run'
import { G } from './state'

let t = -1
const words = story(E.words, () => {
  t = -1
  run.sim.away = true
  G.dusk = 1
  shed()
  lair.open(1, () => herald(() => restart(true)))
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
    progress('evolve')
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
