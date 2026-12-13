import type { Ctx } from '../../core/screen/canvas'
import { UI } from '../../data/look/palette'
import { burst, CX, CY, DEEP, LIT, step, tip, type Look } from './kit'
import { wing } from './wings'

const R = 21, MY = CY - 4

function diamond(g: Ctx, cx: number, cy: number, r: number, col: string) {
  g.fillStyle = col
  for (let j = 0; j < r; j++) g.fillRect(cx - r + j, cy + j, 2 * (r - j), 1), g.fillRect(cx - r + j, cy - 1 - j, 2 * (r - j), 1)
}

export const crest: Look = {
  name: 'Crest',
  says: 'An orange crest like the Evolution shop\'s pillars, with a dragonfly mark',
  at: (x, y) => Math.abs(x + .5 - CX) + Math.abs(y + .5 - MY) <= R,
  draw(g, f) {
    const y = MY + +f.down, ink = f.hot ? UI.gold : UI.rare, beat = step(f.t, 2) % 2 ? LIT : ink
    ;[ink, UI.night, f.hot ? ink : beat, UI.panel].forEach((c, i) => diamond(g, CX, y, R - [0, 2, 4, 5][i], c))
    for (const [len, wide, a, dy] of [[10, 2.4, .22, -3], [9, 2.6, -.3, 0]]) for (const side of [-1, 1]) wing(g, CX + side * .5, y + dy, side, a, len, wide, ink, .8)
    g.fillStyle = f.hot ? UI.gold : DEEP
    g.fillRect(CX - 1, y - 7, 2, 2)
    g.fillStyle = ink
    g.fillRect(CX - 1, y - 5, 2, 5)
    g.fillRect(CX - 1, y, 2, 10)
    burst(g, f, R - 4)
    tip(g, f, MY - R - 2)
  },
}
