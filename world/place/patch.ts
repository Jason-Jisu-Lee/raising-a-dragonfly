import { rng } from '../../core/math/rng'
import type { Kit } from './kit'

const T = ['#f4efe1', '#cfc8bb', '#f4cf52', '#d9952f', '#f0a3b6', '#c96a8a', '#a98be0', '#6e56b0', '#7fb6ea', '#4f7fc0', '#b8741f', '#8a5418']
const KINDS = [[0, 1, 2, 3], [2, 3, 10, 11], [4, 5, 2, 3], [6, 7, 2, 3], [8, 9, 0, 2]]
const HEAD = [['.PP.PP.', 'PPPCPPP', '.PCCDP.', 'SPPDPPS', '.SS.SS.'], ['.PPP.', 'PPCPP', '.SPS.'], ['.P.', 'PCP', '.S.'], ['P', 'S']]
const ORDER = [0, 1, 0, 2, 1, 2, 3, 3]

export function patch(K: Kit, cx: number, cy: number, n: number) {
  const R = rng(700 + n * 31), [P, S, C, D] = KINDS[n % KINDS.length].map(i => T[i]), pal: Record<string, string> = { P, S, C, D }, L = K.L.leaf
  const draw = (px: number[][], y: number, drop: number) => K.queue(y, () => {
    for (const [x, yy] of px) K.b.dim(x + drop, yy + drop + 1)
    for (const [x, yy, c] of px) K.b.set(x, yy, L[c] ?? pal['PSCD'[c - 4]])
  })
  const mat: number[][] = [], at = (x: number, y: number, c: number) => mat.push([Math.round(x), Math.round(y), c])
  for (let j = 0; j < 22; j++) {
    const a = R() * 6.283, d = Math.sqrt(R()), x = cx + Math.cos(a) * d * 9, y = cy + Math.sin(a) * d * 4
    const dx = Math.cos(a) + (R() - .5) * .6, dy = Math.sin(a) * .6, m = Math.hypot(dx, dy), len = 2 + (R() * 3 | 0), lit = R() < .5 ? 3 : 2
    for (let i = 0; i <= len; i++) {
      const fx = x + dx / m * i, fy = y + dy / m * i, w = i > 0 && i < len - 1
      at(fx, fy, 2)
      if (w) at(fx, fy - 1, i < len * .6 ? lit : 2)
      if (w && i > 1) at(fx, fy + 1, 1)
    }
  }
  draw(mat, cy - 2, 1)
  const spots: number[][] = []
  for (let t = 0; t < 400 && spots.length < ORDER.length; t++) {
    const a = R() * 6.283, d = Math.sqrt(R()), x = Math.cos(a) * d * 11, y = Math.sin(a) * d * 5
    if (spots.every(([px, py]) => Math.hypot(px - x, (py - y) * 1.6) > 4.5)) spots.push([x, y])
  }
  spots.sort((a, b) => a[1] - b[1]).forEach(([dx, dy], j) => {
    const head = HEAD[ORDER[j]], flip = R() < .5, x = Math.round(cx + dx), y = Math.round(cy + dy), w = head[0].length, top = y - head.length + 1
    draw(head.flatMap((r, rj) => [...r].flatMap((ch, ri) => ch === '.' ? [] : [[x - (w >> 1) + (flip ? w - 1 - ri : ri), top + rj, 4 + 'PSCD'.indexOf(ch)]])), y, 1)
    if (ORDER[j] < 3) K.flowers.push([x, y - (head.length >> 1)])
  })
  K.zone('flowers', cx, cy - 4, 26, 16)
}
