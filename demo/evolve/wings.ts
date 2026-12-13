import type { Ctx } from '../../core/screen/canvas'
import { UI } from '../../data/look/palette'
import { box } from '../../ui/parts/panel'
import { text } from '../../ui/text/text'
import { burst, CX, CY, DEEP, LIT, rect, step, type Look } from './kit'

const S = 36, X = CX - 18, Y = CY + 16 - S, ROOT = 15, PAIRS = [[14, 3.2, 0, -2], [12.5, 3.6, -.62, 2]], RISE = [.75, .62, .5]

export function wing(g: Ctx, x: number, y: number, side: number, a: number, len: number, wide: number, rim: string, see = .55) {
  const ux = side * Math.cos(a), uy = -Math.sin(a), cx = x + ux * len / 2, cy = y + uy * len / 2, inside = (i: number, j: number) => {
    const dx = i + .5 - cx, dy = j + .5 - cy, u = (dx * ux + dy * uy) / (len / 2), v = (dy * ux - dx * uy) / wide
    return u * u + v * v <= 1
  }
  for (let j = Math.floor(cy - len); j <= cy + len; j++) for (let i = Math.floor(cx - len); i <= cx + len; i++) {
    if (!inside(i, j)) continue
    const edge = !inside(i + 1, j) || !inside(i - 1, j) || !inside(i, j + 1) || !inside(i, j - 1)
    g.fillStyle = edge ? rim : LIT
    g.globalAlpha = edge ? 1 : see
    g.fillRect(i, j, 1, 1)
  }
  g.globalAlpha = 1
}

export const wings: Look = {
  name: 'Spreading wings',
  says: 'Dragonfly wings that flutter, then spread wide on hover, with the caption under them',
  at: rect(X, Y, S, S + 11),
  draw(g, f) {
    const y = Y + +f.down, n = step(f.t, 10), rim = f.hot ? UI.gold : UI.rare, lift = f.hot ? .08 : RISE[[0, 0, 0, 0, 0, 0, 1, 2, 1, 0][n % 10]]
    box(g, X, y, S, S, rim, UI.panel)
    for (const [len, wide, tilt, dy] of PAIRS) for (const side of [-1, 1]) wing(g, CX + .5 + side, y + ROOT + dy, side, lift + tilt, len, wide, rim)
    g.fillStyle = f.hot ? UI.gold : DEEP
    g.fillRect(CX - 1, y + ROOT - 5, 3, 3)
    g.fillStyle = rim
    g.fillRect(CX - 1, y + ROOT - 2, 3, 6)
    g.fillRect(CX, y + ROOT + 4, 1, 12)
    text(g, 'Evolve', CX, y + S + 9, f.hot ? UI.gold : UI.text, 'c', UI.panel)
    burst(g, f, 0, [X, Y, S, S])
  },
}
