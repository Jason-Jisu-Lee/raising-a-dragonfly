import { hash, vnoise } from '../../core/math/noise'
import { H, W } from '../../data/look/screen'
import type { Look } from '../../data/place/looks'
import type { Board } from './board'
import type { Mask } from './land'

const LEAF = [['.##.', '####', '.##.'], ['##.', '###', '.##'], ['##', '##'], ['.#', '##'], ['###', '###']]

export function weed(b: Board, m: Mask, land: Mask, L: Look, seed: number) {
  const on = (x: number, y: number) => x >= 0 && y >= 0 && x < W && y < H && !!m[y * W + x] && !land[y * W + x]
  for (let cy = 0; cy * 4 < H; cy++) for (let cx = 0; cx * 5 < W; cx++) {
    const x = cx * 5 + (cy & 1 ? 2 : 0) + (hash(cx, cy, seed) * 2 | 0), y = cy * 4 + (hash(cx, cy, seed + 1) * 2 | 0), art = LEAF[hash(cx, cy, seed + 3) * LEAF.length | 0]
    const inner = on(x - 7, y - 6) && on(x + 10, y - 6) && on(x - 7, y + 8) && on(x + 10, y + 8)
    if (!on(x, y) || !on(x + 3, y + 2) || hash(cx, cy, seed + 2) > (inner ? .9 : .4)) continue
    art.forEach((row, j) => [...row].forEach((ch, i) => {
      if (ch === '#' && b.is(x + i, y + j, L.water)) b.set(x + i, y + j, L.weed[j === art.length - 1 ? 0 : j || row[i - 1] === '#' ? 1 : 2])
    }))
  }
}

export function mud(b: Board, m: Mask, L: Look) {
  const soil = [...L.grass.slice(1), ...L.earth.slice(1)], on = (x: number, y: number) => x >= 0 && y >= 0 && x < W && y < H && !!m[y * W + x] && b.is(x, y, soil)
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (on(x, y)) b.set(x, y, L.earth[!on(x, y - 1) || !on(x - 1, y) ? 1 : 2])
}

export function pools(b: Board, lobes: number[][], L: Look) {
  const [f, g, h] = [0, 0, 0].map(() => new Float32Array(W * H)), [bed, pond, damp, grit] = [0, 0, 0, 0].map(() => new Uint8Array(W * H)), T = .371, ground = L.earth.slice(1)
  const add = (to: Float32Array, x: number, y: number, rx: number, ry: number, k: number) => {
    for (let j = Math.max(0, Math.floor(y - ry * 1.6)); j < Math.min(H, y + ry * 1.6 + 1); j++) for (let i = Math.max(0, Math.floor(x - rx * 1.6)); i < Math.min(W, x + rx * 1.6 + 1); i++)
      to[j * W + i] += k * Math.max(0, 1 - (((i - x) / rx) ** 2 + ((j - y) / ry) ** 2) / 2.56) ** 2
  }
  for (const [x, y, rx, ry, kind = 0, k = 1] of lobes) {
    if (kind === 2) add(h, x, y, rx, ry, 1)
    else if (kind) add(g, x, y, rx, ry, 1)
    else add(f, x, y, rx, ry, k), k > 0 && add(g, x, y + 2, rx + 5, ry + 3, 1)
  }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) bed[y * W + x] = +b.is(x, y, ground)
  const on = (m: Uint8Array, x: number, y: number) => x >= 0 && y >= 0 && x < W && y < H && !!m[y * W + x]
  const wet = (x: number, y: number) => on(bed, x, y) && f[y * W + x] > .1 && on(bed, x - 3, y) && on(bed, x + 3, y) && on(bed, x, y - 3) && on(bed, x, y + 3) && f[y * W + x] + (vnoise(x / 4, y / 4, 31) - .5) * .4 >= T
  const at = (x: number, y: number) => on(pond, x, y), far = (m: Uint8Array, x: number, y: number, d: number) => !on(m, x - d, y) && !on(m, x + d, y) && !on(m, x, y - d) && !on(m, x, y + d) && !on(m, x, y)
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (wet(x, y)) {
    const l = wet(x - 1, y), r = wet(x + 1, y), tall = wet(x, y - 1) || wet(x, y + 1)
    pond[y * W + x] = +(tall && (l && r || l && wet(x - 2, y) || r && wet(x + 2, y)))
  }
  for (let n = 0; n < 2; n++) for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (at(x, y) && +at(x - 1, y) + +at(x + 1, y) + +at(x, y - 1) + +at(x, y + 1) < 2) pond[y * W + x] = 0
  for (let i = 0; i < W * H; i++) damp[i] = +(!pond[i] && !!bed[i] && g[i] + (vnoise(i % W / 8, (i / W | 0) / 8, 32) - .5) * .6 >= T)
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, speck = hash(x, y, 8)
    if (pond[i]) {
      let up = 0, down = 0
      while (up < 12 && at(x, y - up - 1)) up++
      while (down < 12 && at(x, y + down + 1)) down++
      const q = x / 7 | 0, n = vnoise(x / 5, y / 5, 33), d = 4 + Math.round(n * 3), lip = !up && !at(x - 1, y - 1) && !at(x + 1, y - 1) && x % 7 > 0 && x % 7 < 3 + (hash(q, y, 5) * 3 | 0)
      const rim = up > 1 && (!down || f[i] < T + .08 && down < 2), deep = h[i] > 0 && up > 1 && down > 5 + n * 4 && at(x - d, y) && at(x + d, y)
      b.set(x, y, L.water[up + down < 5 ? up && !at(x + 1, y + 1) && !at(x + 2, y) ? 3 : 2 : lip ? 0 : rim ? 3 : deep ? 1 : 2])
    } else if (damp[i]) b.set(x, y, L.silt)
    else if (bed[i] && (speck < .14 || speck > .95) && vnoise(x / 7, y / 7, 7) > .78 && far(damp, x, y, 3) && far(pond, x, y, 3) && [1, 2, 3, 4].every(k => !on(grit, x - k, y) && !on(grit, x, y - k) && on(bed, x + k, y) && on(bed, x - k, y) && on(bed, x, y - k) && on(bed, x, y + k))) {
      grit[i] = 1
      b.set(x, y, L.earth[speck < .5 ? 3 : 1])
    }
  }
}

export function pebble(b: Board, x: number, y: number, w: number, h: number, L: Look) {
  const ground = [...L.earth.slice(1), L.silt]
  if (!b.is(x - 2, y - 2, ground) || !b.is(x + w + 2, y + h + 2, ground)) return
  for (let i = 1; i <= w; i++) b.dim(x + i, y + h)
  for (let j = 1; j < h; j++) b.dim(x + w, y + j)
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++)
    if (w < 3 || i > 0 && i < w - 1 || j > 0 && (j < h - 1 || h < 3)) b.set(x + i, y + j, L.stone[j === h - 1 ? 0 : j || i >= w / 2 ? 1 : i === 1 && w > 4 ? 3 : 2])
}
