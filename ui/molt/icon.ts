import { ctx, mk, type Ctx } from '../../core/screen/canvas'
import { BADGES, INK } from '../../data/look/badges'
import { UI } from '../../data/look/palette'

const art = mk(15, 15), to = ctx(art)
for (const edge of [1, 0]) BADGES.Molts.forEach((row, j) => [...row].forEach((ch, i) => {
  if (!INK[ch]) return
  to.fillStyle = edge ? UI.panel : INK[ch]
  to.fillRect(i + 1 - edge, j + 1 - edge, 1 + edge * 2, 1 + edge * 2)
}))

export const icon = (g: Ctx, x: number, y: number) => g.drawImage(art, x - 1, y - 1)
