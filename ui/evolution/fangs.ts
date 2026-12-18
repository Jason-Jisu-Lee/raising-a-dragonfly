import { u32 } from '../../core/screen/canvas'
import { WING } from '../../data/dragonfly/colors'
import type { Place, Pt, Raster } from '../../world/dragonfly/sprite/raster'

const RING = u32(WING.outline)

export function tips({ S, p }: Raster, T: Place): Pt[] {
  const [c] = T(0, 0), [u, v] = T(1, 0), ca = u - c, sa = v - c, k = ca * ca + sa * sa, out: number[][] = []
  for (let i = 0; i < S * S; i++) if (p.u[i] === RING) {
    const dx = i % S + .5 - c, dy = (i / S | 0) + .5 - c
    out.push([i % S, i / S | 0, (dx * ca + dy * sa) / k, (dy * ca - dx * sa) / k])
  }
  const top = Math.min(...out.map(o => o[3])), e = out.filter(o => o[3] < top + .4).sort((a, b) => a[2] - b[2])
  const two = (i: number) => e[Math.min(i + 2, e.length - 1)], mid = (i: number) => Math.abs(e[i][2] + two(i)[2])
  let b = 0
  for (let i = 1; i + 2 < e.length; i++) if (mid(i) < mid(b)) b = i
  return [e[b], two(b)].map(t => t.slice(0, 2))
}
