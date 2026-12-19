import { rng } from '../../core/math/rng'
import { EDGE, HUD } from '../../data/game/map'
import { H, W } from '../../data/look/screen'
import { key, ramps, type Look } from '../../data/place/looks'
import { board, type Key } from './board'
import { ground } from './ground'
import { inked } from './inked'
import type { Field } from './meadow'
import type { Mask } from './land'
import { props } from './props'
import { sparks } from './sparks'
import { water } from './water'

type Zone = { kind: 'pads' | 'reeds' | 'flowers' | 'stones' | 'open' | 'mud' | 'weed' | 'shade'; x: number; y: number; rx: number; ry: number }
export type Perch = { x: number; y: number; h: number }
export type Place = {
  art: HTMLCanvasElement; look: Look; zones: Zone[]; perches: Perch[]; flowers: number[][]; sites: number[][]; swarms: number[][]; cover: number[][]; rafts: number[][]; sparks: number[][]
  wet(x: number, y: number, far?: number): boolean
  roof?: HTMLCanvasElement
  hid?(x: number, y: number): boolean
}

function base(seed: number, L: Look, scale: number, more: string[][]) {
  const R = rng(seed), b = board([...ramps(L), ...more]), k = key(L), later: [number, () => void][] = [], S = (v: number) => Math.round(v * scale)
  const zones: Zone[] = [], perches: Perch[] = [], flowers: number[][] = [], sites: number[][] = [], swarms: number[][] = [], cover: number[][] = [], rafts: number[][] = []
  let land: Mask = new Uint8Array(W * H)
  const pick = <T>(list: T[]) => list[R() * list.length | 0]
  const zone = (kind: Zone['kind'], x: number, y: number, rx: number, ry = rx) => zones.push({ kind, x, y, rx, ry })
  const queue = (y: number, draw: () => void) => later.push([y, draw])
  const demo = globalThis as { pondmode?: number; bare?: string }, mode = L.ink ? demo.pondmode ?? 0 : 0, bare = L.ink ? demo.bare ?? '' : ''
  const sprite = (rows: string[], x: number, y: number, flip = false, keys: Key = k, drop = 2, line = false) => queue(y + rows.length, () => {
    if (line) return inked(b, L.ink, c => c.art(rows, x, y, keys, flip))
    if (drop) b.cast(rows, x, y, drop, drop + 1, flip)
    b.art(rows, x, y, keys, flip)
  })
  const at = (x: number, y: number) => land[Math.min(H - 1, Math.max(0, Math.round(y))) * W + Math.min(W - 1, Math.max(0, Math.round(x)))]
  const all = (v: number) => (x: number, y: number, far = 0) => at(x, y) === v && at(x + far, y) === v && at(x - far, y) === v && at(x, y + far) === v && at(x, y - far) === v
  const wet = all(0), dry = all(1)
  return {
    R, b, k, L, S, mode, bare, zones, perches, flowers, sites, swarms, cover, rafts, pick, zone, queue, sprite, wet, dry,
    lay(soil: Mask, deep: Mask | null, sun: Mask | null, calm = 1, rim = 7, field?: Field) {
      ground(b, land = soil, L, deep, sun, seed % 991, calm, rim, field)
    },
    done(): Place {
      later.sort((p, q) => p[0] - q[0]).forEach(([, draw]) => draw())
      const seen = ([x, y]: number[]) => x >= EDGE && x < W - EDGE && y >= EDGE && y < H - EDGE && !HUD.some(([l, t, r, d]) => x >= l && x < r && y >= t && y < d)
      return { art: b.done(), look: L, zones, perches, flowers: flowers.filter(seen), sites, swarms, cover, rafts, sparks: sparks(b, R, L, zones.filter(z => z.kind === 'mud').map(z => [z.x, z.y, z.rx * 1.5, z.ry * 1.5])), wet }
    },
  }
}

export type Base = ReturnType<typeof base>

export function kit(seed: number, L: Look, scale = 1, more: string[][] = []) {
  const K = base(seed, L, scale, more)
  return { ...K, ...water(K, scale), ...props(K) }
}

export type Kit = ReturnType<typeof kit>
