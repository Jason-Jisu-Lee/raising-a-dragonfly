import { rng } from '../../core/math/rng'
import type { Board, Key } from './board'
import { inked } from './inked'

type Wet = (x: number, y: number, far?: number) => boolean
type Leaf = { len: number; lean: number; bend: number; back: boolean }

export function stand(x: number, y: number, n: number, scale: number, wet: Wet, detail: number) {
  const r = rng(x * 613 + y * 389), u = (a: number, z: number) => a + r() * (z - a), S = (v: number) => Math.round(v * scale)
  const reach = S(12 + n * 8), spots: number[][] = []
  for (let t = 0; t < 1500 && spots.length < n * 4; t++) {
    const a = r() * 6.283, d = Math.sqrt(r()) * reach, px = Math.round(x + Math.cos(a) * d), py = Math.round(y + Math.sin(a) * d)
    if (wet(px, py, 2) && !wet(px, py, 15) && spots.every(([qx, qy]) => ((qx - px) / 7) ** 2 + ((qy - py) / 4) ** 2 >= 1)) spots.push([px, py])
  }
  const path = (px: number, py: number, { len, lean, bend }: Leaf) => {
    const pts: number[][] = []
    for (let i = 0, fx = px + .5, fy = py + .5, a = lean; i < len; i++, fx += Math.sin(a), fy -= Math.cos(a), a += bend) pts.push([Math.floor(fx), Math.floor(fy), a])
    return pts
  }
  const plants = spots.map(([px, py], i) => {
    const near = 1 - Math.hypot(px - x, py - y) / reach * .4, tall = i % 2 === 0 ? S(u(42, 64) * near) : 0
    const leaves = Array.from({ length: tall ? 3 : 4 }, (_, j): Leaf => {
      const side = j % 2 ? 1 : -1, arch = r() < .15
      return { len: S(u(20, 42) * near), lean: side * u(.03, .3), bend: side * (arch ? u(.022, .034) : u(.002, .009)), back: j < 2 }
    })
    const tilt = u(-.05, .05), head = S(tall > 46 ? 11 : 8), hx = tall ? path(px, py, { len: tall, lean: tilt, bend: 0, back: false })[tall - 3 - (head >> 1)][0] : px
    return { px, py, tall, leaves, tilt, head, hx }
  })
  return {
    tops: plants.filter(p => p.tall).map(p => ({ x: p.hx, y: p.py, h: (p.tall - 5) / .7 })),
    plants: plants.map(({ px, py, tall, leaves, tilt, head, hx }) => [py, (b: Board, k: Key, ink: string) => inked(b, ink, c => {
      const leaf = (l: Leaf) => path(px, py, l).forEach(([lx, ly, a], i, all) => {
        const ch = detail > 1 && i > all.length * .85 ? '8' : l.back ? '6' : '7', wide = i < all.length * .75
        c.set(lx, ly, k[ch])
        if (wide) Math.abs(Math.sin(a)) < .7 ? c.set(lx + 1, ly, k[ch]) : c.set(lx, ly + 1, k[ch])
      })
      if (detail > 2) for (let i = -2; i < 4; i++) b.dim(px + i, py + 2)
      leaves.filter(l => l.back).forEach(leaf)
      if (tall) {
        const from = tall - head - 3
        path(px, py, { len: tall, lean: tilt, bend: 0, back: false }).forEach(([sx, sy], i) => {
          if (i < from) return c.set(sx, sy, k[6])
          if (i >= tall - 3) return c.set(hx, sy, k[6])
          const end = i === from || i === tall - 4
          for (let j = end ? 0 : -1; j <= (end ? 0 : 1); j++) c.set(hx + j, sy, k[detail && j > 0 ? 'i' : 'j'])
        })
      }
      leaves.filter(l => !l.back).forEach(leaf)
    })] as const),
  }
}
