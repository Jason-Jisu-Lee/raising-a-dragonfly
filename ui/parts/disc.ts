import type { Ctx } from '../../core/screen/canvas'
import { UI } from '../../data/look/palette'

const half = (r: number, j: number) => Math.abs(j) > r ? -1 : Math.floor(Math.sqrt(r * r + r - j * j)), dots = new Map<string, number[]>()

function face(r: number, round: boolean) {
  const key = r + ' ' + round, hit = dots.get(key)
  if (hit) return hit
  const out: number[] = []
  for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (!round || Math.hypot(i, j) <= r + .4) out.push(i, j, (Math.atan2(i, -j) / (Math.PI * 2) + 1) % 1)
  dots.set(key, out)
  return out
}

export function sweep(g: Ctx, cx: number, cy: number, r: number, part: number, col: string, from = 0, round = true) {
  const d = face(r, round)
  g.fillStyle = col
  g.globalAlpha = .3
  for (let n = 0; n < d.length; n += 3) if (d[n + 2] >= from && d[n + 2] < part) g.fillRect(cx + d[n], cy + d[n + 1], 1, 1)
  g.globalAlpha = 1
}

export function disc(g: Ctx, cx: number, cy: number, r: number, edge: string) {
  for (let j = -r; j <= r; j++) {
    const out = half(r, j), into = half(r - 1, j)
    g.fillStyle = edge
    for (const s of [-1, 1]) g.fillRect(s < 0 ? cx - out : cx + into + 1, cy + j, out - into, 1)
    g.globalAlpha = .84
    g.fillStyle = UI.panel
    if (into >= 0) g.fillRect(cx - into, cy + j, into * 2 + 1, 1)
    g.globalAlpha = 1
  }
}
