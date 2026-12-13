import { sound } from '../../audio/player/sound'
import { save } from '../../core/save/save'
import type { Ctx } from '../../core/screen/canvas'
import { UI } from '../../data/look/palette'
import { blood } from '../../ui/blood/blood'
import { note } from '../../ui/parts/note'
import { veil } from '../../ui/parts/veil'
import { menu } from '../../ui/shop/menu'
import { X } from '../../ui/shop/plan'
import { tabs, tabY } from '../../ui/shop/tabs'
import { zones } from '../../ui/shop/zones'
import { place } from '../../world/place/place'

const NAMES = ['Prey', 'Anatomy', 'Instinct', 'Swarm', 'Appetite', 'Wildlife'], ON = 'Anatomy'

export function scene() {
  const z = zones(), keys = menu(() => true)
  let hot = ''
  return {
    move(x: number, y: number) {
      const was = hot
      hot = z.at(x, y)
      if (hot && hot !== was) sound('hover')
    },
    back(g: Ctx) {
      g.drawImage(place().art, 0, 0)
      blood(g, save.blood, false, false)
    },
    rail(g: Ctx) {
      z.flip()
      veil(g, to => {
        tabs(to, z, NAMES.map(n => [n, 9, n === ON ? UI.gold : hot === 'tab:' + n ? UI.border : UI.line]))
        keys.keys(to, z, hot, true)
      })
    },
    tip(g: Ctx) {
      const [k, v] = hot.split(':')
      if (k === 'tab') note(g, [v], X - 4, tabY(NAMES.indexOf(v)) + 1, true)
    },
  }
}
