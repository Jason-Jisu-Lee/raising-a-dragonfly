import { rng } from '../../core/math/rng'
import { BLOOM } from './blooms'

export type Bloom = [number, number, number, boolean, string[]]

export function flora(x: number, y: number, n: number, old: Bloom[], dry: (x: number, y: number, r: number) => boolean): Bloom[] {
  const r = rng(x * 977 + y * 131 + 2)
  const pose = ([kind, bx, by, fl]: Bloom): Bloom => {
    const v = BLOOM[kind]
    return [kind, bx, by, fl, r() < .1 ? v[v.length - 1] : v[r() * (v.length - 1) | 0]]
  }
  if (n < 3) return old.map(pose)
  const RX = n > 5 ? 34 : n > 3 ? 24 : 14, RY = n > 3 ? 11 : 8, pts: number[][] = []
  const free = (px: number, py: number) => !pts.some(([qx, qy]) => ((qx - px) / 11) ** 2 + ((qy - py) / 11) ** 2 < 1)
  for (let t = 0; t < 600 && pts.length < old.length; t++) {
    const a = r() * 6.283, d = Math.sqrt(r()), px = Math.round(x + Math.cos(a) * d * RX), py = Math.round(y + Math.sin(a) * d * RY)
    if (free(px, py) && dry(px, py, 6) && dry(px, py - 9, 5)) pts.push([px, py])
  }
  old.forEach(([, px, py]) => pts.length < old.length && free(px, py) && pts.push([px, py]))
  const kinds: number[] = []
  for (const [kind] of old) {
    let lo = 0, hi = kinds.length
    while (lo < hi) {
      const mid = lo + (hi - lo >> 1)
      if (r() < .5) hi = mid
      else lo = mid + 1
    }
    kinds.splice(lo, 0, kind)
  }
  return pts.map(([px, py], i) => pose([kinds[i], px, py, r() < .5, []])).sort((p, q) => p[2] - q[2])
}
