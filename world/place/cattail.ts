import { rng } from '../../core/math/rng'
import type { Board, Key } from './board'

type Dry = (x: number, y: number, r?: number) => boolean
type Stroke = { x: number; y: number; len: number; a0: number; c: number; back?: boolean }

const INK = '#0e2622'

export function cattail(x: number, y: number, big: boolean, scale: number, mode: number, wet: Dry) {
  const r = rng(x * 613 + y * 389), u = (a: number, z: number) => a + r() * (z - a), S = (v: number) => Math.round(v * scale)
  const few = mode === 3 ? .6 : 1, stalks = Math.max(1, Math.round((big ? 3 : u(1, 2.6)) * (mode === 3 ? .67 : 1))), leaves = Math.round((big ? u(7, 9.9) : u(4, 6.9)) * few)
  const plant = (spread: number) => {
    for (let t = 0; t < 8; t++) { const px = Math.round(x + u(-spread, spread)), py = Math.round(y + u(-1.4, 1.4)); if (wet(px, py, 1)) return [px, py] }
    return null
  }
  const blades: Stroke[] = [], spikes: Stroke[] = []
  for (let i = 0; i < leaves; i++) {
    const at = plant(S(big ? 6 : 4)), side = at && at[0] < x ? -1 : 1, arch = r() < .2
    if (at) blades.push({ x: at[0], y: at[1], len: S(big ? u(20, 44) : u(16, 32)), a0: side * u(.03, .26), c: side * (arch ? u(.026, .036) : u(.002, .012)), back: i % 2 === 0 })
  }
  for (let i = 0; i < stalks; i++) {
    const at = plant(S(big ? 4 : 2))
    if (at) spikes.push({ x: at[0], y: at[1], len: S(big ? u(46, 66) : u(32, 48)), a0: u(-.12, .12), c: u(-.004, .004) })
  }
  const path = (s: Stroke) => {
    const pts: [number, number, number][] = []
    let px = s.x + .5, py = s.y + .5, a = s.a0
    for (let i = 0; i < s.len; i++) {
      pts.push([Math.floor(px), Math.floor(py), a])
      px += Math.sin(a); py -= Math.cos(a); a += s.c
    }
    return pts
  }
  const tops = spikes.map(s => { const p = path(s), [hx] = p[p.length - 6] ?? p[0]; return { x: hx, y: s.y, h: (s.len - 5) / .7 } })
  const draw = (b: Board, k: Key) => {
    const pix = new Map<number, string>(), put = (px: number, py: number, ch: string) => pix.set(py * 4096 + px, k[ch])
    const across = (px: number, py: number, a: number, j: number, ch: string) => Math.abs(Math.sin(a)) < .7 ? put(px + j, py, ch) : put(px, py + j, ch)
    const leaf = (s: Stroke) => path(s).forEach(([px, py, a], i, all) => {
      const n = all.length
      if (mode === 1) {
        const w = i > n * .86 ? 1 : big && i < n * .55 ? 3 : 2
        for (let j = 0; j < w; j++) across(px, py, a, j, i < 2 ? '5' : w === 1 ? i > n - 3 ? '8' : '7' : j === w - 1 ? '5' : j > 0 ? '6' : '7')
      } else {
        const w = i > n * .8 ? 1 : mode === 3 && i < n * .5 ? 3 : 2
        for (let j = 0; j < w; j++) across(px, py, a, j, s.back ? '6' : '7')
      }
    })
    const spike = (s: Stroke) => {
      const p = path(s), n = p.length, head = big ? 11 : 8, h0 = n - head - 3, row = mode === 1 ? big ? 'jiih' : 'jih' : big ? 'jjj' : 'jj'
      p.forEach(([px, py], i) => {
        if (i < h0 || i >= n - 3) return put(px, py, mode === 1 ? '6' : '7')
        const end = i === h0 || i === n - 4, l = px - (row.length >> 1)
        for (let j = end ? 1 : 0; j < row.length - (end ? 1 : 0); j++) put(l + j, py, row[j])
      })
    }
    blades.filter(s => s.back).forEach(leaf)
    spikes.forEach(spike)
    blades.filter(s => !s.back).forEach(leaf)
    const xs = [...blades, ...spikes].map(s => s.x)
    for (let i = Math.min(...xs) - 1; i <= Math.max(...xs) + 1; i++) b.dim(i, y + 2)
    if (mode > 1) for (const i of pix.keys()) for (const d of [-1, 1, -4096, 4096]) if (!pix.has(i + d)) b.set((i + d) % 4096, Math.floor((i + d) / 4096), INK)
    for (const [i, c] of pix) b.set(i % 4096, Math.floor(i / 4096), c)
  }
  return { tops, draw }
}
