import type { Ctx } from '../../core/screen/canvas'
import { GLOW as P } from '../../data/game/hints'
import { UI } from '../../data/look/palette'

export function pulse(g: Ctx, u: number, [x, y, w, h]: number[], [rx, ry, rw, rh]: number[]) {
  if (u < 0 || u >= P.n * P.each) return
  const a = Math.sin(Math.PI * (u % P.each) / P.each) ** 2
  g.fillStyle = UI.gold
  if (P.look === 1) g.globalAlpha = a * .45, g.fillRect(x + 1, y + 1, w - 2, h - 2)
  if (P.look === 2) g.globalAlpha = a, g.fillRect(x, y, w, 1), g.fillRect(x, y + h - 1, w, 1), g.fillRect(x, y, 1, h), g.fillRect(x + w - 1, y, 1, h)
  if (P.look === 3) g.globalAlpha = a * .22, g.fillRect(rx + 1, ry + 1, rw - 2, rh - 2)
  if (P.look === 4) {
    g.globalAlpha = a
    for (const [cx, sx] of [[x - 3, 1], [x + w + 2, -1]]) for (const [cy, sy] of [[y - 3, 1], [y + h + 2, -1]]) g.fillRect(Math.min(cx, cx + sx * 3), cy, 4, 1), g.fillRect(cx, Math.min(cy, cy + sy * 3), 1, 4)
  }
  if (P.look === 5) {
    const ax = x - 9 + Math.round(a * 2), ay = y + (h >> 1)
    g.globalAlpha = 1
    g.fillStyle = UI.panel
    for (let i = 0; i < 4; i++) g.fillRect(ax + i - 1, ay - 4 + i, 3, 9 - i * 2)
    g.fillStyle = UI.gold
    for (let i = 0; i < 4; i++) g.fillRect(ax + i, ay - 3 + i, 1, 7 - i * 2)
  }
  g.globalAlpha = 1
}
