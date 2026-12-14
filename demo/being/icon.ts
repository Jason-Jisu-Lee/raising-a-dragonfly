import { ctx, mk, type Ctx } from '../../core/screen/canvas'

const SIZE = 22, HEX = ['#f0ece2', '#ded7c9', '#8f877b', '#a29a8d', '#e9e2d4', '#7fd4f2', '#e3c88a', '#f4e6b8', '#c9a45c', '#a2854b', '#8f7642', '#735e33']
const ARTS = [
  ['...EEEEE...', '....EEE....', '.....E.....', 'E.........E', 'EE...G...EE', 'EEE.GHI.EEE', 'EE...I...EE', 'E.........E', '.....E.....', '....EEE....', '...EEEEE...'],
  ['...EE.EE...', '....EEE....', '.....E.....', 'E.........E', 'EE...G...EE', '.EE.GHI.EE.', 'EE...I...EE', 'E.........E', '.....E.....', '....EEE....', '...EE.EE...'],
  ['...FFFFF...', '....FFF....', '.....F.....', 'F.........F', 'FF...G...FF', 'FFF.GHI.FFF', 'FF...I...FF', 'F.........F', '.....F.....', '....FFF....', '...FFFFF...'],
  ['.......AABBBBCD.......', '........BBBBDC........', '.........BBBD.........', '.........BBCC.........', '..........DD..........', '......................', '......................', 'A.........HI.........A', 'BB.......HHII.......AB', 'BBBB....HAHIII....AABD', 'BBBBD..HHHIIIIJ..AABBD', 'BBBCD..IIIIIKLJ..ABBBD', 'BCCC....IIIKLK....BBDD', 'CC.......IILK.......DD', 'D.........JJ.........D', '......................', '......................', '..........AA..........', '.........AABB.........', '.........ABBB.........', '........AADDDD........', '.......AADDDDDD.......'],
]
export const ICON_COUNT = ARTS.length
const ICONS = ARTS.map(rows => {
  const a = ctx(mk(rows[0].length, rows.length))
  rows.forEach((row, j) => [...row].forEach((ch, i) => {
    if (ch === '.') return
    a.fillStyle = HEX[ch.charCodeAt(0) - 65]
    a.fillRect(i, j, 1, 1)
  }))
  return a.canvas
})

export const look = { n: 0 }

export function retreatIcon(g: Ctx, cx: number, cy: number) {
  g.imageSmoothingEnabled = false
  g.drawImage(ICONS[look.n], cx - SIZE / 2, cy - SIZE / 2, SIZE, SIZE)
}
