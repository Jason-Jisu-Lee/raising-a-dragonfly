import { ctx, mk, type Ctx } from '../../core/screen/canvas'
import { DF } from '../../data/dragonfly/body'
import { CLAMP } from '../../data/dragonfly/fight'
import { JAWS as J } from '../../data/dragonfly/jaws'

type Px = number[]
type Bez = { s: number; i: number[]; x: number; y: number; h: number; nx: number; ny: number }

const HIT = Math.round(CLAMP.shut * J.fps), N = 56, LX = -Math.SQRT1_2, LY = -Math.SQRT1_2, PX = (J.inner[0][0] + J.outer[0][0]) / 2
const CX = Math.round(PX + (J.inner[2][0] - PX) * J.size - 3), REACH = DF.mouth * DF.scale - 1, baked = new Map<number, { c: HTMLCanvasElement; x: number; y: number }>()
export const rebake = () => baked.clear()
const fade = (age: number) => age < HIT ? (age + 1) / HIT : Math.max(0, 1 - Math.max(0, age - HIT - J.hold) / J.out)
const see = (s: number) => J.see.mouth + (J.see.rest - J.see.mouth) * (1 - (1 - Math.min(1, s / J.see.reach)) ** 3)
const bz = (q: number[][], s: number) => { const u = 1 - s; return [u * u * q[0][0] + 2 * u * s * q[1][0] + s * s * q[2][0], u * u * q[0][1] + 2 * u * s * q[1][1] + s * s * q[2][1]] }
const inTri = (x: number, y: number, t: number[]) => {
  const d1 = (x - t[2]) * (t[1] - t[3]) - (t[0] - t[2]) * (y - t[3]), d2 = (x - t[4]) * (t[3] - t[5]) - (t[2] - t[4]) * (y - t[5]), d3 = (x - t[0]) * (t[5] - t[1]) - (t[4] - t[0]) * (y - t[1])
  return !((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0))
}
const nearest = (S: Bez[], x: number, y: number) => {
  let near = S[0], bd = Infinity
  for (const p of S) { const d = (x - p.x) ** 2 + (y - p.y) ** 2; if (d < bd) [bd, near] = [d, p] }
  return [near, Math.sqrt(bd)] as const
}

function shape(sgn: number, deg: number, k: number, hc: number, hs: number) {
  const a = -deg * sgn * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a), py = (J.inner[0][1] + J.outer[0][1]) / 2 * sgn * k
  const tf = (p: number[]) => { const x = (p[0] - PX) * k, y = p[1] * sgn * k - py, u = PX + x * ca - y * sa, v = py + x * sa + y * ca; return [u * hc - v * hs, u * hs + v * hc] }
  const I = J.inner.map(tf), O = J.outer.map(tf)
  const cv = (s: number): Bez => { const i = bz(I, s), o = bz(O, s), h = Math.hypot(i[0] - o[0], i[1] - o[1]) || 1; return { s, i, x: (i[0] + o[0]) / 2, y: (i[1] + o[1]) / 2, h: Math.max(.35 * k, h / 2), nx: (i[0] - o[0]) / h, ny: (i[1] - o[1]) / h } }
  const S = Array.from({ length: N }, (_, j) => cv(j / (N - 1)))
  const tris = J.teeth.map(([s0, ht]) => {
    const st = Math.min(.95, s0 + (sgn < 0 ? J.shift : 0)), p = cv(Math.max(0, st - .05)), q = cv(Math.min(1, st + .05)), e = cv(st), o = cv(Math.min(1, st + J.rake * .07))
    return [p.i[0], p.i[1], q.i[0], q.i[1], o.i[0] + e.nx * ht * k, o.i[1] + e.ny * ht * k]
  })
  const xs = S.map(p => p.x), ys = S.map(p => p.y), pad = k * 9, got = new Map<string, Px>()
  let glint = '', best = -9
  for (let y = Math.floor(Math.min(...ys) - pad); y <= Math.ceil(Math.max(...ys) + pad); y++) for (let x = Math.floor(Math.min(...xs) - pad); x <= Math.ceil(Math.max(...xs) + pad); x++) {
    const [near, d] = nearest(S, x + .5, y + .5)
    if (d <= near.h + .05) {
      const lam = d > .01 ? ((x + .5 - near.x) * LX + (y + .5 - near.y) * LY) / d * Math.min(1, d / near.h) + .12 : .12
      got.set(x + ',' + y, [x, y, lam > .55 ? 5 : lam > .22 ? 4 : lam > -.15 ? 3 : lam > -.5 ? 2 : 1])
      if (near.s > .15 && near.s < .45 && lam > best) [best, glint] = [lam, x + ',' + y]
    } else if (tris.some(t => inTri(x + .5, y + .5, t))) got.set(x + ',' + y, [x, y, 8])
  }
  for (const t of tris) { const x = Math.floor(t[4]), y = Math.floor(t[5]); got.set(x + ',' + y, [x, y, 9]) }
  if (glint && k > .7) got.get(glint)![2] = 6
  const out = new Map<string, Px>()
  for (const [x, y] of got.values()) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const key = x + dx + ',' + (y + dy)
    if (got.has(key)) continue
    const o = out.get(key) ?? [x + dx, y + dy, 0, 0]
    o[2] += dx
    o[3] += dy
    out.set(key, o)
  }
  for (const [x, y, dx, dy] of out.values()) got.set(x + ',' + y, [x, y, (dx * LX + dy * LY) / (Math.hypot(dx, dy) || 1) > .3 ? 7 : 0])
  return [...got.values()].map(([x, y, t]) => [x, y, t, nearest(S, x + .5, y + .5)[0].s])
}

const pose = (k: number, f: number, hc: number, hs: number) => {
  const deg = f < 0 ? -J.cross : f * J.open
  return [...new Map([...shape(1, deg, k * J.size, hc, hs), ...shape(-1, deg, k * J.size, hc, hs)].map(p => [p[0] + ',' + p[1], p])).values()]
}

function bake(head: number, age: number) {
  const a = head * 2 * Math.PI / DF.headings - Math.PI / 2, hc = Math.cos(a), hs = Math.sin(a), [k, f] = J.frames[age], px = pose(k, f, hc, hs), on = new Set(px.map(p => p[0] + ',' + p[1]))
  const body = (list: Px[]) => list.filter(p => p[2] > 0 && p[2] < 7 && !on.has(p[0] + ',' + p[1]))
  const mid = age === HIT - 1 ? body(pose(1, .75, hc, hs)) : [], far = age === HIT - 1 ? body(pose(1, 1.12, hc, hs)).filter(p => !mid.some(q => q[0] === p[0] && q[1] === p[1])) : []
  const sparks = (J.spark[age - HIT] ?? []).map(([x, y, o]) => { const u = CX + x + .5, v = y + .5; return [Math.floor(u * hc - v * hs), Math.floor(u * hs + v * hc), o] })
  const all = [...px, ...mid, ...far, ...sparks], x0 = Math.min(...all.map(p => p[0])), y0 = Math.min(...all.map(p => p[1]))
  const g = ctx(mk(Math.max(...all.map(p => p[0])) - x0 + 1, Math.max(...all.map(p => p[1])) - y0 + 1)), dot = (x: number, y: number, c: string, o: number) => (g.globalAlpha = o, g.fillStyle = c, g.fillRect(x - x0, y - y0, 1, 1))
  for (const [x, y, , s] of mid) dot(x, y, J.ink[4], .4 * (1 - see(s)))
  for (const [x, y, , s] of far) dot(x, y, J.ink[4], .18 * (1 - see(s)))
  for (const [x, y, t, s] of px) dot(x, y, t === 0 ? J.ink[0] : t === 7 ? J.lit : t === 8 ? J.ink[4] : t === 9 ? J.tip : J.ink[t], 1 - see(s))
  for (const [x, y, o] of sparks) dot(x, y, J.glow, o * (1 - J.see.rest))
  const b = { c: g.canvas, x: x0, y: y0 }
  baked.set(head * 64 + age, b)
  return b
}

let next = 0
const later = (f: (d?: IdleDeadline) => void) => 'requestIdleCallback' in window ? requestIdleCallback(f) : setTimeout(f, 100)
later(function warm(d?: IdleDeadline) {
  const all = DF.headings * J.frames.length
  for (let once = !d; next < all && (once || d!.timeRemaining() > 5); once = false) {
    const head = Math.floor(next / J.frames.length), age = next++ % J.frames.length
    if (!baked.has(head * 64 + age)) bake(head, age)
  }
  if (next < all) later(warm)
})

export function jaws(g: Ctx, x: number, y: number, head: number, time: number) {
  const f = Math.floor(time * J.fps), age = f < HIT ? f : HIT + Math.floor((f - HIT) / J.slow)
  if (age < 0 || age >= J.frames.length) return
  const a = head * 2 * Math.PI / DF.headings - Math.PI / 2, b = baked.get(head * 64 + age) ?? bake(head, age)
  g.globalAlpha = fade(age)
  g.drawImage(b.c, Math.round(x + Math.cos(a) * REACH) + b.x, Math.round(y + Math.sin(a) * REACH) + b.y)
  g.globalAlpha = 1
}
