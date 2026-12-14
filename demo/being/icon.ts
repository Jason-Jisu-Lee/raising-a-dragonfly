import { ctx, mk, type Ctx } from '../../core/screen/canvas'

const SIZE = 22, HEX: Record<string, string> = { A: '#e9e2d4', B: '#e3c88a', C: '#f4e6b8', D: '#c9a45c' }
const ART = ['...AAAAA...', '....AAA....', '.....A.....', 'A.........A', 'AA...B...AA', 'AAA.BCD.AAA', 'AA...D...AA', 'A.........A', '.....A.....', '....AAA....', '...AAAAA...']
const art = ctx(mk(ART[0].length, ART.length))
ART.forEach((row, j) => [...row].forEach((ch, i) => {
  if (!HEX[ch]) return
  art.fillStyle = HEX[ch]
  art.fillRect(i, j, 1, 1)
}))

export function retreatIcon(g: Ctx, cx: number, cy: number) {
  g.imageSmoothingEnabled = false
  g.drawImage(art.canvas, cx - SIZE / 2, cy - SIZE / 2, SIZE, SIZE)
}
