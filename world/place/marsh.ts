import { hash, vnoise } from '../../core/math/noise'
import { rng } from '../../core/math/rng'
import { HUD } from '../../data/game/map'
import { H, W } from '../../data/look/screen'
import { MARSH } from '../../data/place/looks'
import { mud, pebble, pools } from './cover'
import { grove, TOPS } from './grove'
import { afloat, CH, CW, edge, fine, mats, ovals, tufts } from './isles'
import { kit } from './kit'
import { shape, tidy } from './land'
import { patch } from './patch'
import { blades, RUSH } from './reeds'
import { STONE } from './rocks'

const BEDS = 5
const LAND = [{ x: 120, y: 170, rx: 200, ry: 190 }, { x: 580, y: 200, rx: 130, ry: 160 }, { x: 380, y: 40, rx: 70, ry: 40 }]
const FLATS = [{ x: 176, y: 112, rx: 72, ry: 38, k: 1.2, more: 1 }, { x: 110, y: 264, rx: 46, ry: 24, k: .7, bare: 1 }, { x: 572, y: 240, rx: 56, ry: 40, more: 2, bare: 1, plain: 1 }, { x: 250, y: 286, rx: 26, ry: 15 }, { x: 520, y: 96, rx: 30, ry: 18, k: .8, plain: 1 }]
const SPLAT = [{ x: 246, y: 288, rx: 17, ry: 11 }, { x: 268, y: 280, rx: 11, ry: 8 }, { x: 228, y: 293, rx: 9, ry: 6 }]
const WEEDS = [{ x: 400, y: 230, rx: 40, ry: 40 }]

export function marsh(seed: number) {
  const K = kit(seed, MARSH, .55), { R } = K, Q = rng(seed + 77), s = seed % 997
  const cell = ovals(LAND, s), land = fine(cell)
  K.lay(land, fine(tidy((i, j) => vnoise(i / 5, j / 5, s + 9) > .66 && !cell(i, j), CW, CH)), fine(tidy((i, j) => vnoise(i / 9, j / 7, s + 4) > .56, CW, CH)), 1, 4)
  const lobes: number[][] = [], rocks: number[][] = [], green = { ...K.k, 5: K.L.pad[0], 6: K.L.pad[1], 7: K.L.pad[2], 8: K.L.pad[2] }
  const rush = (x: number, y: number, kind: number, flip: boolean) => K.queue(y, () => {
    for (let r = 0; r < 3; r++) for (let i = r - 3; i < 4 - r; i++) K.b.dim(x + i, y + 1 + r)
    blades(K.b, RUSH[kind % RUSH.length], x, y, green, flip)
  })
  K.queue(-2, () => {
    const flat = fine(ovals(FLATS.filter(m => m.rx > 26), s + 6, 3)), splat = shape(ovals(SPLAT, s + 6, 5, .75, .6, 4), 4, 2)
    mud(K.b, flat.map((v, i) => v | splat[i]), K.L)
  })
  K.queue(-1.5, () => pools(K.b, lobes, K.L))
  for (const m of FLATS) {
    const big = m.rx > 40, wet = Array.from({ length: big ? 1 + (Q() * 3 | 0) : +(Q() < .6) }, () => {
      const rx = Math.round(4 + Q() * (big ? 13 : 5)), ry = Math.round(3 + Q() * (big ? 4 : 1))
      return [Math.round(m.x + (Q() - .5) * m.rx * .9), Math.round(m.y + (Q() - .5) * m.ry * .8), rx, ry, Q() < .6 ? 1 : 0, Q() < .5 ? 1 : -1]
    }).map(([x, y, rx, ry, twin, side]) => {
      const a = (rx * 1.3 + 3) * (m.k ?? 1), c = Math.max((ry * 1.2 + 2) * (m.k ?? 1), a * .42), fx = Math.max(0, m.rx * .7 - a * 1.15 - 6), fy = Math.max(0, m.ry * .6 - c - 5)
      return [Math.round(m.x + Math.min(fx, Math.max(-fx, x - m.x))), Math.round(m.y + Math.min(fy, Math.max(-fy, y - m.y))), a, c, twin, side]
    })
    const far = m.rx * .55, [ax, ay] = wet.length ? [Math.round(Math.min(m.x + far, Math.max(m.x - far, wet[0][0] - wet[0][5] * (wet[0][2] + 10)))), wet[0][1] + 4] : [Math.round(m.x + m.rx * .1), Math.round(m.y + m.ry * .1)]
    if (!wet.length) lobes.push([ax + 10, ay - 3, 5, 2.8, 1], [ax + 14, ay - 5, 2.5, 1.8, 1])
    wet.forEach(([x, y, a, c, twin, side], i) => {
      lobes.push([x, y, a, c], [x + side * a * .65, y + c * .45, a * .5, c * .6], [x + side * (a + 8), y + c * .3, 8, 2.5, 1], [x - side * a * .3, y + c + 3, 3, Math.min(5, c * .5), 1])
      if (c >= 7) lobes.push([x, y, a, c, 2])
      if (twin) lobes.push([x - side * a * .5, y - c * .45, a * .42, c * .5])
      for (let n = 0; n < 3; n++) {
        const t = hash(x, y, n) * 6.283
        lobes.push(n ? [x + Math.cos(t) * a * .95, y + Math.sin(t) * c * .95, 3.5, 2.5, 0, -.7] : [x + Math.cos(t) * (a + 2), y + Math.sin(t) * (c + 1), 5, 3.5])
      }
      if (!i && !m.plain) rush(Math.round(x + side * (a * 1.15 + 2)), Math.round(y + c * .45 + 2), FLATS.indexOf(m), side < 0)
      const kind = Q() < .4 && a > 11 || a > 16 ? 1 : 2, sy = Math.round(y - c * .5) + (Q() * c * .5 | 0), flip = Q() < .5
      if (!m.bare) K.sprite(STONE[kind], Math.round(x - side * a) - (STONE[kind][0].length >> 1), sy, flip, K.k, 1)
    })
    for (let j = 0; j < (m.more ?? 0); j++) {
      const [px, py] = wet[0] ?? [m.x, m.y], sx = px < m.x ? 1 : -1, sy = py < m.y ? 1 : -1
      lobes.push([m.x + sx * m.rx * (.3 + j * .2), m.y + (j ? -.3 : .4) * sy * m.ry, 4.5 + j * 2, 2.6 + j * .6])
    }
    for (let i = 0, n = Math.round(m.rx / 18 + Q() * 2); i < n; i++) {
      const x = Math.round(ax + (Q() - .5) * 28), y = Math.round(ay + (Q() - .5) * 15), w = Q() < .5 ? 2 + i % 2 : 3 + i % 3
      if (rocks.every(([px, py]) => Math.abs(px - x) > 6 || Math.abs(py - y) > 4)) rocks.push([x, y]), K.queue(y + 3, () => pebble(K.b, x, y, w, w > 3 ? 3 : 2, K.L))
    }
    for (let i = 0; i < (big ? 3 : 1); i++) {
      const a = Q() * 6.283, x = Math.round(m.x + Math.cos(a) * m.rx * .95), y = Math.round(m.y + Math.sin(a) * m.ry * .95)
      if (K.dry(x, y, 7)) K.tuft(x, y)
    }
    K.zone('mud', m.x, m.y, m.rx * .7, m.ry * .7)
  }
  mats(K, WEEDS, land, s)
  LAND.forEach((o, i) => {
    const x = Math.round(Math.min(W - 30, Math.max(30, o.x))), y = Math.round(Math.min(H - 30, Math.max(30, o.y)))
    tufts(K, o, o.rx / 6, (tx, ty) => FLATS.every(m => Math.hypot(m.x - tx, (m.y - ty) * 1.3) > m.rx))
    if (i < 2) K.stones(x, y + Math.round(o.ry * .3), 3)
    for (const dx of [0, -19, 23, -41].slice(0, i < 2 ? 4 : 3)) if (K.dry(x + dx, y, 4)) {
      const shore = edge(K, x + dx, y)
      if (shore < H - 12) K.reeds(x + dx, shore - 4 - (Q() * 3 | 0), 1)
    }
  })
  afloat(K, 4, 40).forEach(([x, y], i) => K.pads(x, y, 5 + (R() * 3 | 0), i % 2 === 0))
  const beds: number[][] = []
  for (let n = 0; n < 900 && beds.length < BEDS; n++) {
    const x = 30 + Q() * (W - 60), y = 40 + Q() * (H - 80)
    if (K.dry(x, y, 18) && FLATS.every(m => Math.hypot(m.x - x, (m.y - y) * 1.3) > m.rx + 16) && beds.every(([bx, by]) => Math.hypot(bx - x, by - y) > 90) && TOPS.every(([s, , tx, ty]) => Math.hypot(tx - x, ty - y) > s / 2 + 15) && !HUD.some(([l, t, r, d]) => x >= l - 24 && x < r + 24 && y >= t - 24 && y < d + 24)) beds.push([Math.round(x), Math.round(y)])
  }
  beds.forEach(([x, y], i) => patch(K, x, y, i))
  patch(K, 215, 170, 7)
  K.zone('open', 420, H / 2, 60, 40)
  return grove(K.done())
}
