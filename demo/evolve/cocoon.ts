import { UI } from '../../data/look/palette'
import { disc } from '../../ui/parts/disc'
import { art, burst, CX, CY, LIT, round, step, tip, type Look } from './kit'

const R = 16, INK = { A: '#cfad68', B: '#ea7400', C: '#a54d03', D: '#c76000', E: '#843d07' }
const SHELL = ['........AA........', '........AA........', '........AA........', '........AA........', '.......BBBB.......', '......BBBBBB......', '.....BBBBBBBB.....', '....BBBBBBBBBB....', '....BAAAABBBBB....', '...BBAAAAABBBBB...', '...BAAAAAAABBBB...', '...BAAAAAAABBBB...', '..BAAAAAAAABBBBC..', '..BAAAAAAAAABBBC..', '...AAAAAAAAABBB...', '...AAAAAAAAABBC...', '...AAAAAAAAABBC...', '...BBBBBBBBBBBC...', '....AAAAAAABBC....', '....AAAAAAADDE....', '.....BBBBBBBC.....', '.....AAAABBCC.....', '......BBBBCC......', '.......BBCC.......', '.......BCCC.......', '........CC........']
const CRACK = [[12, 7], [12, 8], [11, 9], [11, 10], [12, 11], [12, 12], [13, 13], [12, 14], [12, 15], [11, 16], [12, 17]]

export const cocoon: Look = {
  name: 'Chrysalis',
  says: 'A chrysalis that cracks with light, about to hatch',
  at: round(R),
  draw(g, f) {
    const y = CY + +f.down, n = step(f.t, 12), sway = f.hot ? [0, 1, 0, -1][n % 4] : [0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 0, 0, -1, -1][n % 16]
    const lit = f.hot ? CRACK.length : Math.max(0, Math.min(CRACK.length, (n % 24) - 10))
    disc(g, CX, y, R, f.hot ? UI.gold : UI.rare)
    const x = CX - 9 + sway, top = y - 15
    art(g, SHELL, INK, x, top)
    CRACK.slice(0, lit).forEach(([i, j], k) => {
      g.fillStyle = f.hot ? '#fff' : k === lit - 1 ? '#fff' : LIT
      g.fillRect(x + i, top + j, 1, 1)
    })
    burst(g, f, R)
    tip(g, f, CY - R - 6)
  },
}
