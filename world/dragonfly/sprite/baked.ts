import { rgb } from '../../../core/screen/canvas'

export type Art = { id: number; map: string[]; x: number; y: number; r: number; glass: boolean }

const tint = (hex: string, k: number) => '#' + rgb(hex).map(v => Math.round(k > 1 ? v + (255 - v) * (k - 1) : v * k).toString(16).padStart(2, '0')).join('')
const ramps = new Map<string, Record<string, string>>(), halves = new WeakMap<string[], number[]>()

export const tones = (base: string) => ramps.get(base) ?? ramps.set(base, {
  ...Object.fromEntries([.2, .3, .42, .58, .76, 1, 1.28].map((k, i) => [i, tint(base, k)])),
  e: tint(base, .2), f: tint(base, .4), g: tint(base, .78), p: tint(base, 1.6), line: tint(base, .16),
}).get(base)!

export function shade(art: Art, bx: number, by: number, side: number, tail: boolean) {
  const r = Math.floor((by - art.y) * art.r), ch = art.map[r]?.[Math.floor((bx - art.x) * art.r)]
  if (!ch || ch === '.') return
  if (ch > '9') return ch
  const half = halves.get(art.map) ?? halves.set(art.map, art.map.map(row => row.replace(/\./g, '').length / 2 / art.r)).get(art.map)!
  const lit = bx * side / half[r]
  return String(Math.max(0, Math.min(6, +ch + (lit > .35 ? 1 : lit < -.35 && !tail ? -1 : 0))))
}
