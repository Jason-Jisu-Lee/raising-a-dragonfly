import { ctx, mk, type Ctx } from '../../core/screen/canvas'

const HEX = ['#efeae0', '#dbd3c5', '#978f83', '#c0b8aa', '#707269', '#e9d299', '#a2854b', '#b2e3f1', '#78ccea', '#f4e6b8', '#c9a45c', '#3c6d7f', '#825f3e', '#56a3c0', '#4b514b']
const ARTS = [
  ['...AB....', '..AAB....', '.AABBBB..', 'BBBBBBBB.', '..BBBBBBB', '...BD.BBD', '....D..BD', '.......BB', '.......BB', '.......BB', '.......BB', '.......BC', '.......BC'],
  ['.....AC.....', '.....AC.....', '.BBBBCCBBBB.', 'AABBBCCBBBBB', '.....CC.....', '.BBBBCCBBBB.', '.BBBBBCBBCC.', '.....BC.....', '.....CC.....', '.....CC.....', '.....CO.....', '.....CO.....'],
  ['....AAA......', '...AAADDDD...', '..AAACDDEE...', '.HIC.CCC.....', 'HHIIIIIIIIIII', 'HHILLIIIIIILL', '.NNA.AAA.....', '..AAAADDDD...', '...DDDEEEE...', '....DCC......'],
  ['....ABD..ABCD', '...BCB...ABC.', '..ABC...CBB..', '..ABC..ABA...', '.BAB..BBA....', 'ABD..ABD.....', 'ABD..ABD.....', '.BBB..BBB....', '..BBB..BBB...', '..BBB...BBB..', '...CCC...BCB.'],
  ['..ABBBBBCC..', '....DDCC....', '.....DD.....', '............', 'A....FG....A', 'BB..JKKK..AB', 'BBDFAKKKGABD', 'BCDKKKKMGABD', 'CC..KKMM..DC', 'D....GG....D', '............', '.....AB.....', '....BBBB....'],
  ['...AA.......', '...ABB......', '.BBABBB.....', '.BBBD.......', 'AB.D.......A', 'AB...KG...AB', 'AB..KKGG..BB', 'AB..GGGG..BB', 'AB...GG...BB', 'BB........BB', '.BB......BB.', '.BBBBBBBBBB.', '...BBBBBB...'],
]
export const ICON_COUNT = ARTS.length
const ICONS =ARTS.map(rows => {
  const a = ctx(mk(rows[0].length, rows.length))
  rows.forEach((row, j) => [...row].forEach((ch, i) => {
    if (ch === '.') return
    a.fillStyle = HEX[ch.charCodeAt(0) - 65]
    a.fillRect(i, j, 1, 1)
  }))
  return a.canvas
})

export const look = { n: 0 }

export function retreatIcon(g: Ctx, cx: number, cy: number, k = 2) {
  const c = ICONS[look.n]
  g.imageSmoothingEnabled = false
  g.drawImage(c, Math.round(cx - c.width * k / 2), Math.round(cy - c.height * k / 2), c.width * k, c.height * k)
}
