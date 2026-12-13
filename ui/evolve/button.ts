import { sound } from '../../audio/player/sound'
import { save } from '../../core/save/save'
import type { Ctx } from '../../core/screen/canvas'
import { QUESTS } from '../../data/game/quests'
import { UI } from '../../data/look/palette'
import { disc } from '../parts/disc'
import { SPOT } from '../recall/button'

const R = 16, [CX, CY] = SPOT

export function evolveButton(go: () => void) {
  let hot = false
  const on = (x: number, y: number) => Math.hypot(x - CX, y - CY) < R + 1
  return {
    on: () => QUESTS[save.quest]?.kind === 'evolve',
    hover(x: number, y: number) {
      if (on(x, y) && !hot) sound('hover')
      return hot = on(x, y)
    },
    click(x: number, y: number) {
      if (on(x, y)) go()
      return on(x, y)
    },
    draw(g: Ctx) {
      const col = hot ? UI.gold : UI.rare
      disc(g, CX, CY, R, col)
      g.fillStyle = col
      for (const dy of [-7, -1, 5]) for (let i = 0; i <= 5; i++) for (const s of i ? [-1, 1] : [1]) g.fillRect(CX + s * i, CY + dy + i, 1, 2)
    },
  }
}
