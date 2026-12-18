import { dither } from '../../core/draw/dither'
import { ctx, exact, mk, rgb, type Ctx } from '../../core/screen/canvas'
import { GHOST } from '../../data/game/ghost'
import { RARE, type Rare } from '../../data/game/rare'
import { FOREST as C } from '../../data/look/palette'
import { PREY } from '../../data/enemies/enemies'
import { MOVES, SWING } from '../../data/enemies/moves'
import { blow } from './blow'
import { seen, top } from './ghost'
import type { Prey } from './prey'
import { size, tint } from './rare'
import { nudge } from './knock'
import { SHAPES } from './shapes'
import { INK } from './strokes'

type Bug ={ shape: string; len: number; wide: number; wing: number; chord: number; beat: number; body: string; band: string; eye: string; tint: string; rim: string }
type Pose = { x: number; y: number; h: number; ang: number; flash: number; seed: number; wings: boolean; gold?: boolean; swing?: number; side?: number; rare?: Rare }

const gilded: Record<string, string> = {}
const gilt = (col: string) => gilded[col] ??= rgb(col).reduce((a, b) => a + b) < 300 ? C.husk : C.yellow

const cells =(p: Prey) => PREY[p.kind].power ? PREY[p.kind].len : Math.max(1, Math.ceil(PREY[p.kind].len * p.hp / top(p)))
export const reach = (p: Prey) => (PREY[p.kind].power && MOVES[PREY[p.kind].shape]?.front || cells(p) / 2) * size(p)
export const under = (p: Prey) => MOVES[PREY[p.kind].shape]?.attack === 'lift' && (p.swing ?? 1) < SWING.hit

const dots = new Map<number, string>(), hues = new Map<string, number[]>()

function flush(g: Ctx) {
  for (const [at, col] of dots) hues.get(col)?.push(at) ?? hues.set(col, [at])
  for (const [col, list] of hues) {
    g.fillStyle = col
    for (const at of list) g.fillRect((at >> 14) - 4096, (at & 16383) - 4096, 1, 1)
  }
  dots.clear()
  hues.clear()
}

function plot(g: Ctx, p: Pose, shadow: boolean, batch: boolean) {
  const r = p.rare, sc = r?.size ?? 1, b = Math.ceil(sc), o = (b - 1) / 2, c = Math.cos(p.ang) * sc, s = Math.sin(p.ang) * sc, x0 = p.x + (shadow ? p.h * .45 : 0), y0 = p.y - (shadow ? 0 : p.h * .7)
  return (along: number, across: number, col: string, thin = false, up = 0) => {
    const x = Math.round(x0 + c * along - s * across - o), y = Math.round(y0 + s * along + c * across - up * sc - o), fill = shadow ? C.deep : p.flash > 0 ? C.white : r ? tint(col, r) : p.gold && !thin ? gilt(col) : col
    if (b > 1) {
      g.fillStyle = fill
      for (let i = 0; i < b; i++) for (let j = 0; j < b; j++) if (!shadow || dither(x + i, y + j, thin ? .25 : .5)) g.fillRect(x + i, y + j, 1, 1)
      return
    }
    if (shadow && !dither(x, y, thin ? .25 : .5)) return
    if (batch && x > -4096 && x < 4096 && y > -4096 && y < 4096) return void dots.set(x + 4096 << 14 | y + 4096, fill)
    g.fillStyle = fill
    g.fillRect(x, y, 1, 1)
  }
}

function drawBug(g: Ctx, k: Bug, p: Pose, n: number, t: number, shadow: boolean, batch: boolean) {
  const dot = plot(g, p, shadow, batch), edge = (k.wide - 1) / 2, make = SHAPES[k.shape], m = MOVES[k.shape]
  const fold = p.h < 6 ? .45 : m?.soft ? .725 + .275 * Math.sin((t * k.beat + p.seed) * 6.283) : (t * k.beat + p.seed * 7) % 1 >= .5 ? .45 : 1
  if (make) {
    const b = m && (p.swing ?? 1) < 1 ? blow(m.attack, m.curl, p.swing!) : null
    const pen = b ? (a: number, c: number, col: string, thin?: boolean) => {
      const up = shadow ? 0 : b.lift * .7 + (a > SWING.horn ? b.horn * Math.min(1, (a - SWING.horn) / 5) : 0)
      if (a < m.waist) [a, c] = [m.waist + (a - m.waist) * b.tuck, c * (.7 + .3 * Math.min(1, Math.abs(b.tuck)))]
      dot(a - b.d, c, col, thin, up)
    } : n < k.len ? (a: number, c: number, col: string, thin?: boolean) => a >= k.len / 2 - n && dot(a - (k.len - n) / 2, c, col, thin) : dot
    make(pen, !p.wings ? 0 : p.h < 6 ? .3 : fold, t + p.seed * 9, b?.w, m?.walk && p.h < 6 ? Math.sin((p.x + p.y) * 1.5) : 0, p.side)
    if (b && m.curl && b.tuck < -.7) for (const j of [1, 2]) dot(m.waist - (m.rear + m.waist) * b.tuck + j - b.d, 0, j > 1 ? C.white : INK)
    return
  }
  if (p.wings) for (const side of [-1, 1]) for (let i = 1; i <= k.wing; i += .5) {
    const span = Math.max(1, k.chord * (1 - (i - 1) / k.wing))
    for (let j = 0; j < span; j += .5) dot(n / 2 - 1 - j - (k.chord > 1 ? 0 : i * .4), side * (edge + i * fold), k.rim && (i > k.wing - 1 || j > span - 1) ? k.rim : k.tint, true)
  }
  for (let i = 0; i < n; i += .5) for (let w = -edge; w <= edge; w += .5)
    if (k.wide < 3 || i >= 1 && i < n - 1 || Math.abs(w) < edge) dot(i - n / 2, w, i >= n - 1 ? k.eye : k.band && i & 1 ? k.band : k.body)
}

const SIDE = 64, veil = ctx(mk(SIDE, SIDE)), frac = (n: number) => n - Math.floor(n)

function spirit(g: Ctx, p: Prey, t: number, shadow: boolean) {
  const k = PREY[p.kind], f = seen(p)
  g.save()
  if (shadow) {
    g.globalAlpha *= GHOST.shade * f
    drawBug(g, k, p, cells(p), t, true, false)
    return g.restore()
  }
  const ox = Math.round(p.x) - SIDE / 2, oy = Math.round(p.y - p.h * .7) - SIDE / 2
  veil.setTransform(1, 0, 0, 1, 0, 0)
  veil.clearRect(0, 0, SIDE, SIDE)
  veil.setTransform(1, 0, 0, 1, -ox, -oy)
  drawBug(veil, k, p, cells(p), t, false, true)
  flush(veil)
  veil.setTransform(1, 0, 0, 1, 0, 0)
  veil.globalCompositeOperation = 'source-atop'
  veil.globalAlpha = GHOST.pale
  veil.fillStyle = p.gold ? C.yellow : GHOST.ink
  veil.fillRect(0, 0, SIDE, SIDE)
  veil.globalAlpha = 1
  veil.globalCompositeOperation = 'source-over'
  g.globalAlpha *= GHOST.see * f
  g.drawImage(veil.canvas, ox, oy)
  g.fillStyle = p.gold ? C.yellow : GHOST.ink
  for (let i = 0; i < GHOST.wisps; i++) {
    const u = t + i / GHOST.wisps + p.seed, age = frac(u), n = Math.floor(u) * 7 + i
    g.globalAlpha = .8 * (1 - age) * f
    g.fillRect(Math.round(p.x + (frac(Math.sin(n) * 43758.5) - .5) * k.len), Math.round(p.y - p.h * .7 - 2 - age * GHOST.rise), 1, 1)
  }
  g.restore()
}

function specks(g: Ctx, p: Prey, r: Rare, t: number) {
  g.fillStyle = r.ink
  for (let i = 0; i < RARE.specks; i++) {
    const u = t * .8 + i / RARE.specks + p.seed, age = frac(u), n = Math.floor(u) * 7 + i
    g.globalAlpha = .9 * (1 - age)
    g.fillRect(Math.round(p.x + (frac(Math.sin(n) * 43758.5) - .5) * 10 * r.size), Math.round(p.y - p.h * .7 - 3 * r.size - age * 10), 1, 1)
  }
  g.globalAlpha = 1
}

export function drawPrey(g: Ctx, p: Prey, t: number, shadow = false) {
  const [dx, dy] = nudge(p.knock ?? 0, p.kick ?? 0, t)
  p.x += dx
  p.y += dy
  body(g, p, t, shadow)
  p.x -= dx
  p.y -= dy
}

function body(g: Ctx, p: Prey, t: number, shadow: boolean) {
  if (p.ghost) return spirit(g, p, t, shadow)
  const batch = exact(g) && !p.rare
  drawBug(g, PREY[p.kind], p, cells(p), t, shadow, batch)
  if (batch) flush(g)
  if (p.rare && !shadow) specks(g, p, p.rare, t)
  if (!p.gold || shadow) return
  const k = (t * 2 + p.seed * 9) % 2 | 0, r = PREY[p.kind].len / 2 + 3
  g.fillStyle = C.white
  for (const [dx, dy] of k ? [[-r, -2], [r - 1, 3]] : [[r, -3], [-r + 1, 2]]) g.fillRect(Math.round(p.x + dx), Math.round(p.y - p.h * .7 + dy), 1, 1)
}
