import { sound } from '../../audio/player/sound'
import { short } from '../../core/math/num'
import { shake } from '../../core/math/shake'
import { past } from '../../core/save/armed'
import { afford, progress, save, spend, store } from '../../core/save/save'
import type { Ctx } from '../../core/screen/canvas'
import { DEMO } from '../../data/game/demo'
import { UI } from '../../data/look/palette'
import { disc } from '../parts/disc'
import { gem, orb } from '../parts/icons'
import { note } from '../parts/note'
import { SPOT } from '../recall/button'
import { text, width } from '../text/text'

const TIP = ['Complete Demo', ''], BOX = width(TIP[0]) + 10 | 1, R = 16, CX = SPOT[0] + R * 2 + 4, CY = SPOT[1], LEFT = CX - (BOX >> 1), LOW = CY - R - 10

export function demoButton(done: () => void) {
  let hot = false, no = -9
  const on = (x: number, y: number) => Math.hypot(x - CX, y - CY) < R + 1, now = () => performance.now() / 1000
  return {
    on: () => past('rhinocerosbeetle') && !save.ended,
    hover(x: number, y: number) {
      if (on(x, y) && !hot) sound('hover')
      hot = on(x, y)
      return hot && afford(DEMO.cost)
    },
    click(x: number, y: number) {
      if (!on(x, y)) return false
      if (!afford(DEMO.cost)) return no = now(), sound('tired'), true
      spend(DEMO.cost)
      save.ended = true
      sound('buy')
      progress('demo')
      store()
      done()
      return true
    },
    draw(g: Ctx) {
      const x = CX + shake(now() - no, .24), can = afford(DEMO.cost)
      disc(g, x, CY, R, hot ? UI.gold : UI.line)
      gem(g, x, CY, hot ? UI.gold : UI.text, 6)
      if (!hot) return
      note(g, TIP, LEFT, CY - R - 4, false, true, BOX)
      orb(g, LEFT + 7, LOW - 4, can ? '' : UI.dim)
      text(g, short(DEMO.cost), LEFT + 13, LOW, can ? UI.text : UI.dim)
    },
  }
}
