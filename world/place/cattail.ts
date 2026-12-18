import { rng } from '../../core/math/rng'
import type { Board, Key } from './board'

type Dry = (x: number, y: number, r?: number) => boolean

export function cattail(x: number, y: number, big: boolean, scale: number, mode: number, wet: Dry) {
  const r = rng(x * 613 + y * 389), u = (a: number, z: number) => a + r() * (z - a), S = (v: number) => Math.round(v * scale)
  const lean = mode < 3 ? 1 : .6, stalks = Math.max(1, Math.round((big ? 3 : u(1, 2.6)) * (mode < 3 ? 1 : .67))), leaves = Math.round((big ? u(7, 9.9) : u(4, 6.9)) * lean)
  const plant = (spread: number) => {
    for (let t = 0; t < 8; t++) { const px = Math.round(x + u(-spread, spread)), py = Math.round(y + u(-1.4, 1.4)); if (wet(px, py, 1)) return [px, py] }
    return null
  }
  const blades = Array.from({ length: leaves }, (_, i) => {
    const at = plant(S(big ? 6 : 4)), side = at && at[0] < x ? -1 : 1, arch = r() < .2
    return at && { x: at[0], y: at[1], len: S(big ? u(20, 44) : u(16, 32)), a0: side * u(.03, .26), c: side * (arch ? u(.026, .036) : u(.002, .012)), back: i % 2 === 0 }
  }).filter(v => v !== null)
  const spikes = Array.from({ length: stalks }, () => {
    const at = plant(S(big ? 4 : 2))
    return at && { x: at[0], y: at[1], len: S(big ? u(42, 64) : u(30, 46)), a0: u(-.12, .12), c: u(-.004, .004) }
  }).filter(v => v !== null)
  const path = (s: { x: number; y: number; len: number; a0: number; c: number }) => {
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
    const xs = [...blades, ...spikes].map(s => s.x)
    for (let i = Math.min(...xs) - 1; i <= Math.max(...xs) + 1; i++) b.dim(i, y + 2)
    const leaf = (s: typeof blades[number], col: string, edge: string) => path(s).forEach(([px, py, a], i, all) => {
      b.set(px, py, k[col])
      if (i < all.length * .6) Math.abs(Math.sin(a)) < .7 ? b.set(px + (s.a0 < 0 ? -1 : 1), py, k[edge]) : b.set(px, py + 1, k[edge])
    })
    blades.filter(s => s.back).forEach(s => leaf(s, mode === 1 ? '7' : '6', mode === 1 ? '6' : '6'))
    spikes.forEach(s => {
      const p = path(s), n = p.length, head = big ? 10 : 8, w = big ? 3 : 2, h0 = n - head - 3
      p.forEach(([px, py], i) => {
        if (i < h0 || i >= n - 3) return b.set(px, py, k['7'])
        const end = i === h0 || i === n - 4, l = px - (w > 2 ? 1 : 0)
        for (let j = end && w > 2 ? 1 : 0; j < (end && w > 2 ? 2 : w); j++) b.set(l + j, py, k[mode === 1 && j === w - 1 ? 'i' : 'j'])
      })
    })
    blades.filter(s => !s.back).forEach(s => leaf(s, '7', mode === 1 ? '6' : '7'))
  }
  return { tops, draw }
}
