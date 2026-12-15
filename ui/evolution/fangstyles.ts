import { u32 } from '../../core/screen/canvas'
import { JAW, WING } from '../../data/dragonfly/colors'
import { FOREST as F } from '../../data/look/palette'
import type { Place, Pt, Raster } from '../../world/dragonfly/sprite/raster'

export type Fang = (r: Raster, T: Place, grab: number) => void

const RING = u32(WING.outline), POSE = [[.4, 2], [.4, 0], [.8, 4]], SIDES = [-1, 1]

const edge = ({ S, p }: Raster, T: Place, deep: number) => {
  const [c] = T(0, 0), [u, v] = T(1, 0), ca = u - c, sa = v - c, k = ca * ca + sa * sa, out: number[][] = []
  for (let i = 0; i < S * S; i++) if (p.u[i] === RING) {
    const dx = i % S + .5 - c, dy = (i / S | 0) + .5 - c
    out.push([i % S, i / S | 0, (dx * ca + dy * sa) / k, (dy * ca - dx * sa) / k])
  }
  const top = Math.min(...out.map(o => o[3]))
  return out.filter(o => o[3] < top + deep).sort((a, b) => a[2] - b[2])
}

const tips = (r: Raster, T: Place, pose: number): Pt[] => {
  const [deep, gap] = POSE[pose], e = edge(r, T, deep), mid = (i: number) => Math.abs(e[i][2] + e[Math.min(i + gap, e.length - 1)][2])
  let b = 0
  for (let i = 1; i + gap < e.length; i++) if (mid(i) < mid(b)) b = i
  return (gap ? [e[b], e[Math.min(b + gap, e.length - 1)]] : [e[b]]).map(t => t.slice(0, 2))
}

const step = (T: Place, x: number, y: number): Pt => {
  const [a, b] = T(0, 0), [c, d] = T(x, y), h = Math.hypot(c - a, d - b)
  return [Math.round((c - a) / h), Math.round((d - b) / h)]
}

const go = (p: Pt, ...v: Pt[]): Pt => v.reduce((a, b) => [a[0] + b[0], a[1] + b[1]], p)
const lit = (a: Pt, b: Pt) => a[0] * .6 + a[1] * .8 - b[0] * .6 - b[1] * .8

export const STYLES: [name: string, line: string, fang: Fang][] = [
  ['Glint', 'One mandible tip in the outline catches the light: a single bright pixel', (r, T, grab) => {
    const t = tips(r, T, grab).sort(lit)
    for (const p of t) r.put(p, F.t0, 0)
    r.put(t[0], '#ffffff', 0)
  }],
  ['Gold points', 'Two gold tips set into the outline at the head front', (r, T, grab) => {
    for (const t of tips(r, T, grab)) r.put(t, JAW, 0)
  }],
  ['Pale fangs', 'Two pale fang tips 1 px past the head front, a dark jaw between them', (r, T, grab) => {
    const f = step(T, 0, -1), m = tips(r, T, 1)[0], pair = tips(r, T, 0)
    for (const t of pair) r.put(go(t, f), grab === 1 ? F.t2 : F.white, 0)
    r.put(go(m, f), grab === 1 ? F.white : F.t2, 0)
  }],
  ['Pincers', 'Two curved gold mandibles hug the head front, 1 px out', (r, T, grab) => {
    if (grab === 1) return tips(r, T, 0).forEach(t => r.put(t, JAW, 0))
    const f = step(T, 0, -1)
    tips(r, T, 0).forEach((t, i) => {
      r.put(go(t, f), JAW, 0)
      if (grab) r.put(go(t, f, step(T, SIDES[i], -1)), JAW, 0)
    })
    for (const t of tips(r, T, 2)) r.put(go(t, f), F.t0, 0)
  }],
  ['Flick', 'Hidden in flight; two gold fangs flick out 2 px on the bite frames only', (r, T, grab) => {
    const f = step(T, 0, -1)
    if (grab) tips(r, T, 0).forEach((t, i) => {
      r.put(go(t, f), JAW, 0)
      r.put(go(t, f, step(T, SIDES[i] * (grab > 1 ? 1 : -1), -1)), JAW, 0)
    })
  }],
]
