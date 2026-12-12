import { sound } from '../../audio/player/sound'
import { short } from '../../core/math/num'
import { shake } from '../../core/math/shake'
import { molting, need, ready } from '../../core/save/molt'
import { save } from '../../core/save/save'
import type { Ctx } from '../../core/screen/canvas'
import { ORB, UI } from '../../data/look/palette'
import { gauge } from '../parts/bar'
import { note } from '../parts/note'

const X = 14, Y = 31, WIDE = 64, BEAT = 250, JIG = .24, now = () => performance.now() / 1000

export function meter(open: () => void) {
  let hot = false, no = -9
  return {
    hover(x: number, y: number) {
      hot = molting() && x >= X - 2 && x < X + WIDE + 2 && y >= Y - 3 && y < Y + 7
      return hot && ready()
    },
    click() {
      if (!hot) return false
      if (ready()) open()
      else no = now(), sound('tired')
      return true
    },
    draw(g: Ctx) {
      if (!molting()) return
      gauge(g, X + shake(now() - no, JIG), Y, WIDE, save.blood / need(), ORB['#'])
      if (ready()) {
        g.globalAlpha = .6 + .4 * Math.sin(performance.now() / BEAT)
        g.fillStyle = UI.gold
        for (const [x, y, w, h] of [[X - 1, Y - 1, WIDE + 2, 1], [X - 1, Y + 4, WIDE + 2, 1], [X - 1, Y, 1, 4], [X + WIDE, Y, 1, 4]]) g.fillRect(x, y, w, h)
        g.globalAlpha = 1
      }
      if (hot) note(g, [`${short(Math.floor(Math.min(save.blood, need())), true)} / ${short(need())} Lifeblood`, ...ready() ? ['Click to molt'] : []], X + WIDE + 6, Y - 8)
    },
  }
}
