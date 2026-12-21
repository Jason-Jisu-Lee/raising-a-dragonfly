import { sound } from '../../audio/player/sound'
import { short } from '../../core/math/num'
import { shake } from '../../core/math/shake'
import { past } from '../../core/save/armed'
import { afford, save } from '../../core/save/save'
import type { Ctx } from '../../core/screen/canvas'
import { EVOLVE as E, ep } from '../../data/game/evolve'
import { UNKNOWN } from '../../data/game/unknown'
import { UI } from '../../data/look/palette'
import { G } from '../../world/game/state'
import { disc } from '../parts/disc'
import { gem } from '../parts/icons'
import { note } from '../parts/note'
import { SPOT } from '../recall/button'
import { text } from '../text/text'
import { DEEP, LIT } from './kit'

const R = 16, [CX, CY] = SPOT, FILL = 1.2, LOW = CY - R - 10, BAND: number[][] = [], COST = short(E.cost) + ' lifeblood', able = () => afford(E.cost) && G.eye < 0
for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) {
  const d = Math.hypot(i, j)
  if (d > R - 3.4 && d <= R + .4) BAND.push([i, j, (Math.atan2(i, -j) / (Math.PI * 2) + 1) % 1])
}

export function evolveButton(go: () => boolean) {
  let hot = false, ready = false, from = 0, no = -9
  const on = (x: number, y: number) => Math.hypot(x - CX, y - CY) < R + 1, now = () => performance.now() / 1000
  return {
    on: () => past('giant'),
    hover(x: number, y: number) {
      if (on(x, y) && !hot) sound('hover')
      hot = on(x, y)
      return hot && able()
    },
    click(x: number, y: number) {
      if (!on(x, y)) return false
      if (!able() || !go()) return no = now(), sound('tired'), true
      hot = false
      return true
    },
    draw(g: Ctx) {
      const t = now(), can = able(), why = [...G.eye < 0 ? [] : [UNKNOWN.bar], ...afford(E.cost) ? [] : [COST]], x = CX + shake(t - no, .24)
      if (can !== ready) [ready, from] = [can, t]
      const u = t - from, part = can ? Math.min(1, Math.floor(u * 30) / 30 / FILL) : 0, full = part >= 1, beat = full && Math.floor((u - FILL) * 3) % 2 === 0
      disc(g, x, CY, R, UI.line)
      for (const [i, j, a] of BAND) {
        g.fillStyle = a >= part ? can ? DEEP : UI.faint : hot ? UI.gold : beat ? LIT : UI.rare
        g.globalAlpha = a >= part ? .5 : 1
        g.fillRect(x + i, CY + j, 1, 1)
      }
      g.globalAlpha = 1
      gem(g, x, CY, full ? hot ? UI.gold : UI.rare : UI.dim, 6)
      if (beat) g.fillStyle = '#fff', g.fillRect(x - 2, CY - 3, 1, 2)
      if (!hot) return
      note(g, ['Evolve', `+${ep(save.earned)} EP`, ...why], 8, LOW, false, true, undefined, true)
      why.forEach((l, i) => text(g, l, 13, LOW - 6 - (why.length - 1 - i) * 11, UI.foe))
    },
  }
}
