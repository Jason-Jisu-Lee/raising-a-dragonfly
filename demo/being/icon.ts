import { ctx, mk, type Ctx } from '../../core/screen/canvas'
import { INK } from '../../data/look/badges'

const ART = ['', '.......##..', '......##.##', '.....##.##.', 'ccc.##.##..', 'ccccctctctc', 'ccc.##.##..', '.....##.##.', '......##.##', '.......##..']
const art = ctx(mk(11, 11))
ART.forEach((row, j) => [...row].forEach((ch, i) => {
  if (!INK[ch]) return
  art.fillStyle = INK[ch]
  art.fillRect(i, j, 1, 1)
}))

export function retreatIcon(g: Ctx, x: number, y: number, k = 2) {
  g.imageSmoothingEnabled = false
  g.drawImage(art.canvas, x, y, 11 * k, 11 * k)
}
