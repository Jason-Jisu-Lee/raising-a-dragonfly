import { UI } from '../../data/look/palette'
import { art, burst, CX, CY, DEEP, LIT, ring, round, solid, step, tip, type Look } from './kit'

const R = 15, UP = ['...#...', '..###..', '.#####.', '#######', '..###..', '..###..', '..###..']

export const glow: Look = {
  name: 'Glow pulse',
  says: 'Round prestige button with a pulsing ring, as in Clicker Heroes and most idle games',
  at: round(R),
  draw(g, f) {
    const y = CY + +f.down, n = step(f.t, 8) % 12
    if (n < 5) {
      g.globalAlpha = [.9, .7, .5, .35, .2][n]
      ring(g, CX, CY, R + 1 + n, n < 2 ? LIT : UI.rare)
      ring(g, CX, CY, R + 2 + n, n < 2 ? LIT : UI.rare)
      g.globalAlpha = 1
    }
    solid(g, CX, y, R, f.hot ? UI.gold : UI.rare)
    ring(g, CX, y, R, f.hot ? '#e3c88a' : f.down ? DEEP : LIT)
    art(g, UP, { '#': UI.panel }, CX - 6, y - 8, 2)
    burst(g, f, R)
    tip(g, f, CY - R - 6)
  },
}
