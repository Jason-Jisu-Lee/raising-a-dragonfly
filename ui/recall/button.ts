import { sound } from '../../audio/player/sound'
import { shake } from '../../core/math/shake'
import type { Ctx } from '../../core/screen/canvas'
import { RECALL } from '../../data/game/map'
import { LAIR } from '../../data/look/lair'
import { UI } from '../../data/look/palette'
import { H } from '../../data/look/screen'
import { G } from '../../world/game/state'
import { disc, sweep } from '../parts/disc'
import { tied } from '../lair/rules'
import { note } from '../parts/note'
import { width } from '../text/text'

export const NO = ['You must complete the required objective first']
const TIP = ['Return to Lair'], STAY = 2.5, BOX = width(TIP[0]) + 10 | 1, R = 16, CX = (BOX >> 1) - 6, CY = H - 12 - R, LIFT = 11
const INK: Record<string, string[]> = { '#': [UI.text, UI.gold], o: [UI.text, UI.gold], s: ['#a8a294', '#8f7642'] }

export const SPOT = [CX, CY, R + 2, R + 2]

export function recallButton(press: () => void, drop: () => void) {
  let hot = false, no = -9
  const on = (x: number, y: number) => Math.hypot(x - CX, y - CY) < R + 1, now = () => performance.now() / 1000
  return {
    hover(x: number, y: number) {
      if (on(x, y) && !hot) sound('hover')
      if (hot && !on(x, y)) drop()
      return hot = on(x, y)
    },
    click(x: number, y: number) {
      if (on(x, y) && tied()) no = now(), sound('tired')
      else if (on(x, y)) press()
      return on(x, y)
    },
    lift: drop,
    draw(g: Ctx, dy: number) {
      const jig = shake(now() - no, RECALL.shake), cut = G.cut < RECALL.shake, part = G.cast >= 0 ? G.cast / RECALL.time : cut ? G.part : +(G.lit < RECALL.flash)
      disc(g, CX + jig, CY + dy, R, hot ? UI.gold : UI.line)
      if (part) sweep(g, CX + shake(G.cut, RECALL.shake), CY + dy, R - 1, part, cut ? UI.foe : G.cast < 0 ? '#fff' : UI.text)
      LAIR.forEach((row, j) => [...row].forEach((ch, i) => {
        if (ch === '.') return
        g.fillStyle = INK[ch][+hot]
        for (const x of i ? [CX - i, CX + i] : [CX]) g.fillRect(x + jig, CY + dy - LIFT + j, 1, 1)
      }))
      if (now() - no < STAY) note(g, NO, 8, CY - R - 4, false, true)
      else if (hot) note(g, TIP, 8, CY - R - 4, false, true, BOX)
    },
  }
}
