import { ctx, mk, type Ctx } from '../../core/screen/canvas'
import { BADGES, INK } from '../../data/look/badges'

const made = new Map<string, HTMLCanvasElement>()

export function badge(g: Ctx, name: string, x: number, y: number, k = 1) {
  const art = BADGES[name]
  if (!art) return
  let c = made.get(name)
  if (!c) {
    made.set(name, c = mk(13, 13))
    const to = ctx(c)
    art.forEach((row, j) => [...row].forEach((ch, i) => {
      if (!INK[ch]) return
      to.fillStyle = INK[ch]
      to.fillRect(i, j, 1, 1)
    }))
  }
  g.imageSmoothingEnabled = false
  g.drawImage(c, x, y, 13 * k, 13 * k)
}
