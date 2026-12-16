import { parse } from '../chip/mml.mjs'

export const SR = 44100
const TAU = Math.PI * 2, hz = m => 440 * 2 ** ((m - 69) / 12)
let seed = 7
const rand = () => (seed = seed * 1664525 + 1013904223 >>> 0) / 4294967296
const white = () => rand() * 2 - 1

function biquad(type, f, q = .707, db = 0) {
  const w = TAU * f / SR, c = Math.cos(w), al = Math.sin(w) / (2 * q), A = 10 ** (db / 40)
  let b0, b1, b2, a0, a1, a2
  if (type === 'lp') [b0, b1, b2, a0, a1, a2] = [(1 - c) / 2, 1 - c, (1 - c) / 2, 1 + al, -2 * c, 1 - al]
  else if (type === 'hp') [b0, b1, b2, a0, a1, a2] = [(1 + c) / 2, -(1 + c), (1 + c) / 2, 1 + al, -2 * c, 1 - al]
  else if (type === 'bp') [b0, b1, b2, a0, a1, a2] = [al, 0, -al, 1 + al, -2 * c, 1 - al]
  else[b0, b1, b2, a0, a1, a2] = [1 + al * A, -2 * c, 1 - al * A, 1 + al / A, -2 * c, 1 - al / A]
  b0 /= a0, b1 /= a0, b2 /= a0, a1 /= a0, a2 /= a0
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0
  return x => {
    const y = b0 * x + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2
    x2 = x1, x1 = x, y2 = y1, y1 = y
    return y
  }
}
const through = (buf, ...fs) => {
  for (const f of fs) for (let i = 0; i < buf.length; i++) buf[i] = f(buf[i])
  return buf
}

function ep({ f, vel, dur }) {
  const n = Math.ceil((dur + .3) * SR), out = new Float32Array(n), w = TAU * f / SR, w2 = w * 1.0006
  const tau = 2.3 * (261 / f) ** .4, idx = (.2 + 1.5 * vel * vel) * Math.min(1.25, (300 / f) ** .5), amp = vel ** 1.2
  for (let i = 0; i < n; i++) {
    const t = i / SR, env = Math.min(1, t / .004) * Math.exp(-t / tau) * (t > dur ? Math.exp(-(t - dur) / .07) : 1)
    const I = idx * (.3 + .7 * Math.exp(-t / .4))
    const tine = .2 * vel * Math.exp(-t / .1) * Math.sin(w * i + .5 * Math.exp(-t / .05) * Math.sin(14 * w * i))
    out[i] = amp * env * (.5 * Math.sin(w * i + I * Math.sin(w * i)) + .5 * Math.sin(w2 * i + I * .85 * Math.sin(w2 * i)) + tine)
  }
  return out
}

function pluck({ f, vel, dur }, { sustain = 2.6, bright = .5, ring = 0, pos = .22 } = {}) {
  const hold = Math.max(dur, ring), n = Math.ceil((hold + .35) * SR), out = new Float32Array(n), w = TAU * f / SR
  const a = Math.min(.85, Math.max(.05, (.58 - .13 * Math.log2(f / 110)) * (1.4 - .8 * bright)))
  const mag = (1 - a) / Math.sqrt(1 - 2 * a * Math.cos(w) + a * a), pd = Math.atan2(a * Math.sin(w), 1 - a * Math.cos(w)) / w
  const rho = Math.min(.99995, Math.exp(-6.908 / (sustain * (220 / f) ** .35 * f)) / mag), off = Math.exp(-6.908 / (.14 * f))
  const D = SR / f - pd, N = Math.floor(D - .3), fr = D - N, C = (1 - fr) / (1 + fr), line = new Float32Array(N)
  const cut = Math.exp(-TAU * (500 + 3800 * vel) * (.5 + bright) / SR)
  let y = 0
  for (let pass = 0; pass < 3; pass++) for (let i = 0; i < N; i++) {
    if (!pass) line[i] = white()
    y = (1 - cut) * line[i] + cut * y
    if (pass) line[i] = y
  }
  const raw = line.slice(), shift = Math.max(1, Math.round(pos * N))
  let mean = 0, peak = 0
  for (let i = 0; i < N; i++) mean += (line[i] = raw[i] - raw[(i + N - shift) % N]) / N
  for (let i = 0; i < N; i++) peak = Math.max(peak, Math.abs(line[i] -= mean))
  for (let i = 0; i < N; i++) line[i] *= vel ** 1.2 / peak
  let p = 0, lp = 0, x1 = 0, y1 = 0
  const offAt = hold * SR, rise = .0015 * SR
  for (let i = 0; i < n; i++) {
    const x = line[p]
    out[i] = i < rise ? x * i / rise : x
    lp = (1 - a) * x + a * lp
    const ap = C * lp + x1 - C * y1
    x1 = lp, y1 = ap
    line[p] = (i > offAt ? rho * off : rho) * ap
    if (++p === N) p = 0
  }
  return out
}

function modal({ f, vel, dur }, set, { rel = .12, click = .1, let: ring = 0 } = {}) {
  const hold = Math.max(dur, ring), n = Math.ceil((hold + rel * 5) * SR), out = new Float32Array(n), soft = lp1(1800)
  for (const [ratio, amp, tau, hard] of set) {
    const fk = f * ratio
    if (fk > 11000) continue
    const w = TAU * fk / SR, d = Math.exp(-1 / (tau * (261 / f) ** .5 * SR)), a0 = amp * (hard ? vel * vel : vel)
    let e = a0
    for (let i = 0; i < n; i++) out[i] += (e *= d) * Math.sin(w * i)
  }
  for (let i = 0; i < n; i++) {
    const t = i / SR
    out[i] = (out[i] * Math.min(1, t / .002) + click * vel * soft(white()) * Math.exp(-t / .004)) * (t > hold ? Math.exp(-(t - hold) / rel) : 1)
  }
  return out
}
const lp1 = fc => {
  const a = Math.exp(-TAU * fc / SR)
  let y = 0
  return x => y = (1 - a) * x + a * y
}

function flute({ f, vel, dur }) {
  const n = Math.ceil((dur + .16) * SR), out = new Float32Array(n), air = biquad('bp', Math.min(f * 2, 7000), 1.2)
  let ph = 0, vp = 0
  for (let i = 0; i < n; i++) {
    const t = i / SR, up = Math.min(1, t / .075), env = (.5 - .5 * Math.cos(Math.PI * up)) * (t > dur ? Math.max(0, 1 - (t - dur) / .14) ** 2 : 1)
    const depth = Math.min(1, Math.max(0, (t - .3) / .5))
    vp += TAU * 5.1 / SR
    ph += TAU * f * (1 + .0035 * depth * Math.sin(vp)) * (1 - .012 * Math.exp(-t / .03)) / SR
    const tone = Math.sin(ph) + .18 * Math.sin(2 * ph + .4) + .08 * Math.sin(3 * ph) + .025 * Math.sin(4 * ph)
    out[i] = vel * env * (tone * (1 + .07 * depth * Math.sin(vp)) + air(white()) * (.1 + .5 * Math.exp(-t / .05)))
  }
  return out
}

function shaku({ f, vel, dur }) {
  const n = Math.ceil((dur + .2) * SR), out = new Float32Array(n), air = biquad('bp', Math.min(f * 2.2, 6500), .9), hiss = biquad('bp', 2600, .7)
  let ph = 0, vp = 0
  for (let i = 0; i < n; i++) {
    const t = i / SR, up = Math.min(1, t / .11), env = (.5 - .5 * Math.cos(Math.PI * up)) * (t > dur ? Math.max(0, 1 - (t - dur) / .18) ** 2 : 1)
    const depth = Math.min(1, Math.max(0, (t - .35) / .6)), w = white()
    vp += TAU * 4.6 / SR
    ph += TAU * f * (1 + .006 * depth * Math.sin(vp)) * (1 - .03 * Math.exp(-t / .07)) / SR
    const tone = Math.sin(ph) + .32 * Math.sin(2 * ph + .4) + .14 * Math.sin(3 * ph) + .05 * Math.sin(4 * ph)
    out[i] = vel * env * (tone * (1 + .1 * depth * Math.sin(vp)) + air(w) * (.16 + .5 * Math.exp(-t / .08)) + hiss(w) * .03)
  }
  return out
}

const cycle = (f, amp) => {
  const t = new Float32Array(2049)
  for (let k = 1; k * f < 5000; k++) for (let i = 0, a = amp(k * f, k); i < 2049; i++) t[i] += a * Math.sin(TAU * k * i / 2048)
  return t
}
const read = (t, p) => {
  const x = (p - Math.floor(p)) * 2048, i = x | 0
  return t[i] + (t[i + 1] - t[i]) * (x - i)
}

function strings({ f, vel, dur }, { swell = .35 } = {}) {
  const n = Math.ceil((dur + .6) * SR), out = new Float32Array(n), wave = cycle(f, (fk, k) => 1 / k / (1 + (fk / (500 + 900 * vel)) ** 2)), rise = Math.min(swell, dur * .6)
  for (const [cents, rate] of [[-11, 4.4], [-5, 5.1], [0, 4.8], [6, 5.4], [12, 4.6]]) {
    let p = rand()
    for (let i = 0; i < n; i++) {
      const t = i / SR
      p += f * 2 ** (cents / 1200) * (1 + .0025 * Math.min(1, t / .8) * Math.sin(TAU * rate * t + cents)) / SR
      out[i] += .3 * vel * read(wave, p) * (.5 - .5 * Math.cos(Math.PI * Math.min(1, t / rise))) * (t > dur ? Math.max(0, 1 - (t - dur) / .6) ** 2 : 1)
    }
  }
  return out
}

function horn({ f, vel, dur }) {
  const n = Math.ceil((dur + .35) * SR), out = new Float32Array(n), [soft, full] = [420, 1100].map(cut => cycle(f, (fk, k) => k ** -.5 / Math.sqrt(1 + (fk / cut) ** 4)))
  for (const cents of [-7, 0, 6]) {
    let p = rand()
    for (let i = 0; i < n; i++) {
      const t = i / SR, env = (.5 - .5 * Math.cos(Math.PI * Math.min(1, t / .12))) * (.85 + .15 * Math.exp(-t / .3)) * (t > dur ? Math.max(0, 1 - (t - dur) / .35) ** 2 : 1), b = vel * env
      p += f * 2 ** (cents / 1200) * (1 - .015 * Math.exp(-t / .04)) * (1 + .002 * Math.min(1, t / 1.2) * Math.sin(TAU * 4.7 * t)) / SR
      out[i] += .4 * vel * env * (read(soft, p) * (1 - b) + read(full, p) * b)
    }
  }
  return out
}

function bass({ f, vel, dur }) {
  const n = Math.ceil((dur + .15) * SR), out = new Float32Array(n)
  let ph = 0
  for (let i = 0; i < n; i++) {
    const t = i / SR, h = Math.exp(-t / .28)
    ph += TAU * f * (1 + .012 * Math.exp(-t / .02)) / SR
    const env = Math.min(1, t / .006) * (.4 + .6 * Math.exp(-t / 1.1)) * (t > dur ? Math.exp(-(t - dur) / .04) : 1)
    out[i] = vel * env * (Math.sin(ph) + (.28 + .35 * h) * Math.sin(2 * ph) + (.07 + .22 * h) * Math.sin(3 * ph) + .1 * h * Math.sin(4 * ph) + .05 * h * Math.sin(5 * ph))
  }
  return out
}

function pulse({ f, vel, dur }) {
  const n = Math.ceil((dur + .12) * SR), out = new Float32Array(n), ks = []
  for (let k = 1; k * f < 6000; k += 2) ks.push([k, 1 / k / (1 + (k * f / 2400) ** 2)])
  let ph = 0, vp = 0
  for (let i = 0; i < n; i++) {
    const t = i / SR, depth = Math.min(1, Math.max(0, (t - .28) / .4))
    vp += TAU * 5.4 / SR
    ph += TAU * f * (1 + .003 * depth * Math.sin(vp)) / SR
    let s = 0
    for (const [k, a] of ks) s += a * Math.sin(k * ph)
    out[i] = vel * s * Math.min(1, t / .008) * (.45 + .55 * Math.exp(-t / .6)) * (t > dur ? Math.exp(-(t - dur) / .05) : 1)
  }
  return out
}

function piano({ f, vel, dur }, { pedal = 0 } = {}) {
  const hold = dur + pedal, n = Math.ceil((hold + .5) * SR), out = new Float32Array(n)
  const B = Math.min(.0015, .0002 * (f / 261) ** 1.2), fc = 300 + 1500 * vel, tau = 2.3 * (261 / f) ** .55, thump = lp1(180)
  for (let k = 1; k <= 14; k++) {
    const fk = k * f * Math.sqrt(1 + B * k * k)
    if (fk > 9000) break
    const amp = Math.abs(Math.sin(Math.PI * k / 8.3)) / k ** .9 * Math.exp(-fk / (fc * 2)), tk = tau / (1 + .3 * (k - 1))
    const fast = Math.exp(-1 / (tk * .2 * SR)), slow = Math.exp(-1 / (tk * SR))
    for (const [det, share] of [[1.00028, .5], [.99972, .5]]) {
      const w = TAU * fk * det / SR, cw = Math.cos(w), sw = Math.sin(w)
      let c = Math.cos(k * det), s = Math.sin(k * det), e1 = .6 * amp * share, e2 = .4 * amp * share
      for (let i = 0; i < n; i++) {
        out[i] += (e1 + e2) * s
        const c2 = c * cw - s * sw
        s = s * cw + c * sw
        c = c2
        e1 *= fast, e2 *= slow
      }
    }
  }
  for (let i = 0; i < n; i++) {
    const t = i / SR
    out[i] = vel ** 1.1 * (out[i] * Math.min(1, t / .003) + .5 * thump(white()) * Math.exp(-t / .02)) * (t > hold ? Math.exp(-(t - hold) / .1) : 1)
  }
  return out
}

function kit({ m, vel }) {
  const make = (sec, fn) => Float32Array.from({ length: sec * SR | 0 }, (_, i) => vel * fn(i / SR, i))
  if (m === 'k') {
    let ph = 0
    const tick = lp1(900)
    return make(.4, t => {
      ph += TAU * (46 + 80 * Math.exp(-t / .03)) / SR
      return Math.sin(ph) * Math.min(1, t / .002) * Math.exp(-t / .12) + .25 * tick(white()) * Math.exp(-t / .004)
    })
  }
  if (m === 's') {
    const a = biquad('bp', 1900, .7), b = biquad('hp', 700)
    return make(.4, t => b(a(white())) * Math.min(1, t / .006) * Math.exp(-t / .085) * 1.6 + .25 * Math.sin(TAU * 185 * t) * Math.exp(-t / .05))
  }
  if (m === 'i') {
    const a = biquad('bp', 1700, 2)
    return make(.15, t => (.5 * Math.sin(TAU * 430 * t) + .3 * Math.sin(TAU * 1130 * t)) * Math.exp(-t / .018) + a(white()) * Math.exp(-t / .008))
  }
  if (m === 'h') {
    const a = biquad('hp', 6500), b = biquad('lp', 11000)
    return make(.12, t => b(a(white())) * Math.min(1, t / .002) * Math.exp(-t / .02))
  }
  if (m === 'a') {
    const a = biquad('bp', 5200, 1)
    return make(.2, t => a(white()) * (t < .03 ? (t / .03) ** 2 : Math.exp(-(t - .03) / .028)) * 2)
  }
  if (m === 'K') {
    let ph = 0
    const tick = lp1(1400)
    return make(.55, t => {
      ph += TAU * (44 + 95 * Math.exp(-t / .028)) / SR
      return Math.tanh(1.6 * Math.sin(ph) * Math.min(1, t / .0015) * Math.exp(-t / .16)) * .8 + .35 * tick(white()) * Math.exp(-t / .006)
    })
  }
  if (m === 'S') {
    const a = biquad('bp', 1100, .8), b = biquad('hp', 350), c = biquad('lp', 2600)
    return make(.5, t => c(b(a(white()))) * Math.min(1, t / .002) * (Math.exp(-t / .11) + .5 * Math.exp(-t / .03)) * 1.9 +(.5 * Math.sin(TAU * 192 * t) + .25 * Math.sin(TAU * 331 * t)) * Math.exp(-t / .07))
  }
  if (m === 'H' || m === 'O') {
    const a = biquad('bp', 4000, 1), b = biquad('hp', 2500), c = biquad('lp', 5000), tau = m === 'H' ? .02 : .12
    return make(m === 'H' ? .15 : .6, t => c(b(a(white()))) * Math.min(1, t / .0015) * Math.exp(-t / tau) * 1.8)
  }
  if (m === 't' || m === 'u') {
    const low = m === 't' ? 78 : 112
    let ph = 0
    return make(.5, t => {
      ph += TAU * low * (1 + .45 * Math.exp(-t / .045)) / SR
      return Math.sin(ph) * Math.min(1, t / .003) * Math.exp(-t / .17)
    })
  }
  if (m === 'T') {
    let ph = 0
    const skin = lp1(420)
    return make(2, t => {
      ph += TAU * (48 + 55 * Math.exp(-t / .05)) / SR
      return Math.tanh(1.5 * Math.sin(ph) * Math.min(1, t / .003) * Math.exp(-t / .42)) + 1.2 * skin(white()) * Math.exp(-t / .05)
    })
  }
  throw Error('no drum ' + m)
}

const INST = {
  ep,
  nylon: n => pluck(n),
  harp: n => pluck(n, { sustain: 4.5, bright: .62, ring: 2.4, pos: .36 }),
  vibes: (n, o) => modal(n, [[1, 1, 2.4], [4, .15, .7, 1], [10, .04, .14, 1]], o),
  marimba: n => modal(n, [[1, 1, .5], [3.98, .28, .11, 1], [9.7, .09, .03, 1]], { click: .2 }),
  flute, bass, pulse, piano, kit, shaku, strings, horn,
  guitar: (n, o) => pluck(n, o),
  koto: n => pluck(n, { sustain: 1.9, bright: .6, ring: .5, pos: .13 }),
}

function reverb(inL, inR, rt, damp) {
  const n = inL.length, L = [1423, 1637, 1811, 2011, 2251, 2473, 2707, 2969], lines = L.map(l => new Float32Array(l)), at = L.map(() => 0), low = L.map(() => 0)
  const g = L.map(l => 10 ** (-3 * l / (rt * SR))), outL = new Float32Array(n), outR = new Float32Array(n), v = new Float64Array(8), pre = .022 * SR | 0
  const diff = len => {
    const buf = new Float32Array(len)
    let p = 0
    return x => {
      const d = buf[p], y = d - .6 * x
      buf[p] = x + .6 * y
      if (++p === len) p = 0
      return y
    }
  }
  const dl = [diff(223), diff(491)], dr = [diff(241), diff(457)]
  for (let i = 0; i < n; i++) {
    const xl = i < pre ? 0 : dl[1](dl[0](inL[i - pre])), xr = i < pre ? 0 : dr[1](dr[0](inR[i - pre]))
    let sum = 0
    for (let k = 0; k < 8; k++) {
      const raw = lines[k][at[k]]
      low[k] += (raw - low[k]) * (1 - damp)
      sum += v[k] = low[k] * g[k]
    }
    sum *= .25
    for (let k = 0; k < 8; k++) {
      lines[k][at[k]] = v[k] - sum + (k & 1 ? xr : xl)
      if (++at[k] === L[k]) at[k] = 0
    }
    outL[i] = .3 * (v[0] - v[2] + v[4] - v[6])
    outR[i] = .3 * (v[1] - v[3] + v[5] - v[7])
  }
  through(outL, biquad('hp', 200), biquad('lp', 5200))
  through(outR, biquad('hp', 200), biquad('lp', 5200))
  return [outL, outR]
}

function echo(inL, inR, D, fb) {
  const n = inL.length, l = new Float32Array(n), r = new Float32Array(n), fl = lp1(2600), fr = lp1(2600)
  for (let i = D; i < n; i++) {
    l[i] = fl(.5 * (inL[i - D] + inR[i - D]) + fb * r[i - D])
    r[i] = fr(fb * l[i - D])
  }
  return [l, r]
}

export function render(song, only) {
  const tick = 60 / song.bpm / 48, total = Object.values(song.parts).map(p => parse(p.mml, p.inst === 'kit').end)
  const n = Math.ceil((Math.max(...total) * tick + (song.tail ?? 5)) * SR), mix = [new Float32Array(n), new Float32Array(n)]
  const rev = [new Float32Array(n), new Float32Array(n)], del = [new Float32Array(n), new Float32Array(n)], stems = {}
  seed = song.bpm * 7919 | 0
  for (const [name, p] of Object.entries(song.parts)) {
    if (only && !only.includes(name)) continue
    if (song.own) seed = [...name].reduce((a, ch) => a * 31 + ch.charCodeAt(0) | 0, song.bpm * 7919 | 0)
    const bus = [new Float32Array(n), new Float32Array(n)], { human = [.006, .08], strum = 0, pan = 0, spread = 0, gain = 1 } = p
    const notes = parse(p.mml, p.inst === 'kit').notes, all = notes.flatMap(n => [n.m].flat()), mean = all.reduce((a, m) => a + m, 0) / all.length
    const sw = p.straight ? .5 : song.swing ?? .5, U = song.feel ?? 24, bend = t => t - t % U + (t % U < U / 2 ? t % U * 2 * sw : U * sw + (t % U - U / 2) * 2 * (1 - sw))
    if (song.swing) for (const note of notes) {
      const end = bend(note.t + note.d * note.q / 8)
      note.t = bend(note.t)
      note.d = (end - note.t) * 8 / note.q
    }
    for (const note of notes) {
      const ms = [note.m].flat().sort((a, b) => a - b), dur = note.d * note.q / 8 * tick, late = (rand() - .5) * 2 * human[0]
      const ghost = song.cut != null && !p.keep && note.t >= song.cut, at = note.t % 192
      ms.forEach((m, j) => {
        const kitNote = p.inst === 'kit', lift = !song.own || kitNote ? 1 : 1 + Math.max(-1, Math.min(1, (m - mean) / 12)) * .07 + (at === 0 ? .04 : at === 96 ? .02 : at % 48 ? -.03 : 0)
        const vel = Math.min(1, note.v / 15 * lift * (1 + (rand() - .5) * 2 * human[1]))
        const buf = INST[p.inst](kitNote ? { m, vel } : { f: hz(m), vel, dur }, p.opts), s0 = Math.max(0, Math.round((.05 + (p.late ?? 0) + note.t * tick + late + j * strum) * SR))
        if (ghost) return
        const where = Math.max(-1, Math.min(1, pan + (kitNote ? 0 : spread * (m - 60) / 24))), gl = Math.cos((where + 1) * Math.PI / 4), gr = Math.sin((where + 1) * Math.PI / 4)
        const len = Math.min(buf.length, n - s0), out = 220
        for (let i = 0; i < len; i++) {
          const x = buf[i] * (len - i < out ? (len - i) / out : 1)
          bus[0][s0 + i] += x * gl
          bus[1][s0 + i] += x * gr
        }
      })
    }
    if (p.trem) for (let i = 0; i < n; i++) {
      const s = p.trem * Math.sin(TAU * 4.3 * i / SR)
      bus[0][i] *= 1 + s
      bus[1][i] *= 1 - s
    }
    for (const b of bus) through(b, ...(p.eq ?? []).map(e => biquad(...e)))
    let sq = 0
    for (let c = 0; c < 2; c++) for (let i = 0; i < n; i++) {
      const x = bus[c][i] * gain
      sq += x * x
      mix[c][i] += x
      rev[c][i] += x * (p.rev ?? .2)
      del[c][i] += x * (p.del ?? 0)
    }
    stems[name] = +(10 * Math.log10(sq / n / 2 + 1e-12)).toFixed(1)
  }
  const wet = reverb(rev[0], rev[1], song.rt ?? 2, song.damp ?? .45), rep = echo(del[0], del[1], Math.round((song.echo ?? .75) * 60 / song.bpm * SR), .35)
  const fadeN = (song.fade ?? 1.5) * SR, curve = song.curve ?? 1, hush = new Float32Array(n).fill(1)
  for (const [from, to, depth] of song.hush ?? []) {
    const a = (.05 + from * tick) * SR | 0, b = (.05 + to * tick - .012) * SR | 0, down = .09 * SR, up = .01 * SR
    for (let i = a; i < b && i < n; i++) hush[i] = Math.max(depth, 1 - (1 - depth) * (i - a) / down, 1 - (1 - depth) * (b - i) / up)
  }
  let peak = 0, sq = 0, loud = 0
  for (let c = 0; c < 2; c++) {
    const hp = biquad('hp', 32), lp = biquad('lp', song.tone ?? 5600)
    for (let i = 0; i < n; i++) {
      const x = lp(hp(mix[c][i] + wet[c][i] + rep[c][i])) * Math.min(1, (n - i) / fadeN) ** curve * hush[i]
      mix[c][i] = x
      peak = Math.max(peak, Math.abs(x))
      sq += x * x
    }
  }
  for (let i = 0, win = SR * 3, run = 0; i < n; i++) {
    run += mix[0][i] ** 2 + mix[1][i] ** 2 - (i >= win ? mix[0][i - win] ** 2 + mix[1][i - win] ** 2 : 0)
    if (i >= win) loud = Math.max(loud, run)
  }
  return { l: mix[0], r: mix[1], peak, rms: Math.sqrt(sq / n / 2), loud: Math.sqrt(loud / SR / 6), stems }
}
