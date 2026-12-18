import { rng } from '../../core/math/rng'

export type Bloom = [number, number, number, boolean, string[]]
export type Flora = { mode: number; poses: string[][][] }

export function flora({ mode, poses }: Flora, x: number, y: number, n: number, old: Bloom[], dry: (x: number, y: number, r: number) => boolean): Bloom[] {
  const r = rng(x * 977 + y * 131 + mode)
  const pose = ([kind, bx, by, fl]: Bloom): Bloom => {
    const v = poses[kind]
    return [kind, bx, by, fl, r() < .1 ? v[v.length - 1] : v[r() * (v.length - 1) | 0]]
  }
  if (mode === 1 || n < 3) return old.map(pose)
  const RX = n > 5 ? 34 : n > 3 ? 24 : 14, RY = n > 3 ? 11 : 8, pts: number[][] = []
  const free = (px: number, py: number) => !pts.some(([qx, qy]) => ((qx - px) / 11) ** 2 + ((qy - py) / 11) ** 2 < 1)
  for (let t = 0; t < 600 && pts.length < old.length; t++) {
    const a = r() * 6.283, d = Math.sqrt(r()), px = Math.round(x + Math.cos(a) * d * RX), py = Math.round(y + Math.sin(a) * d * RY)
    if (free(px, py) && dry(px, py, 6) && dry(px, py - 9, 5)) pts.push([px, py, Math.atan2(py - y, px - x)])
  }
  old.forEach(([, px, py]) => pts.length < old.length && free(px, py) && pts.push([px, py, Math.atan2(py - y, px - x)]))
  const kinds = old.map(o => o[0]).sort((a, b) => mode === 3 ? a - b : r() - .5)
  if (mode === 3) pts.sort((p, q) => p[2] - q[2])
  return pts.map(([px, py], i) => pose([kinds[i], px, py, r() < .5, []])).sort((p, q) => p[2] - q[2])
}
