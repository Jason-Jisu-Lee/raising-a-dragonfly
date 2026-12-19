import { muffle } from '../../../audio/player/music'
import { clamp } from '../../../core/math/clamp'
import { ctx, mk, type Ctx } from '../../../core/screen/canvas'
import { H, W } from '../../../data/look/screen'
import { fresh, pose, S, set } from './pose'

const SW = 160, SH = 90, DONE = 5, MUTE = .5, LEAVE = .8, STEP = 1 / 12, MID = S >> 1, X = 80 - MID, Y = 61 - MID, CUT = 65, DEEP = 5, RISE = 29
const NEAR = 1, OUT = 1.4, FREE = 2.9, OPEN = 3.9, FAR = 4.25, LIFT = 4.4
const MOTE = '#2c5a44', TAN = '#c8a66a', HOLLOW = '#2a1d10', PALE = '#e6f4ee', GLINTS = [[-14, -2, 0], [14, -2, .04], [-12, 5, .1], [12, 5, .14], [0, -8, .07]]
const span = (t: number, a: number, b: number) => clamp((t - a) / (b - a)), ease = (x: number) => x * x * (3 - 2 * x), q = (v: number, n: number) => Math.round(v * n) / n
const clock = () => performance.now() / 1000
const scene = ctx(mk(SW, SH)), o = ctx(mk(S, S))
let at = -DONE

function tinted(src: HTMLCanvasElement, ink: string, a: number) {
  o.globalCompositeOperation = 'copy'
  o.globalAlpha = 1
  o.drawImage(src, 0, 0)
  o.globalCompositeOperation = 'source-atop'
  o.globalAlpha = a
  o.fillStyle = ink
  o.fillRect(0, 0, S, S)
  o.globalAlpha = 1
  return o
}

export const rite = {
  shown: () => clock() - at < DONE,
  start() {
    at = clock()
    fresh()
    muffle(true, MUTE)
    setTimeout(() => muffle(false, LEAVE), (DONE - LEAVE) * 1000)
  },
  hover: () => false,
  click() {},
  key: () => true,
  draw(g: Ctx) {
    const t = clock() - at, f = Math.floor(t / STEP) * STEP
    if (t >= DONE) return
    scene.drawImage(set(), 0, 0)
    scene.fillStyle = MOTE
    for (let i = 0; i < 12; i++) scene.fillRect((i * 37 + 11) % SW, SH - Math.floor(f * 7 + i * 23) % (SH + 8), 1, 1)
    const shut = q(ease(span(f, .35, .95)), 8), gap = Math.round(span(f, NEAR + .1, OUT)), wide = Math.round(span(f, OUT, OUT + .4))
    const husk = tinted(pose(1 - .15 * shut, .75 * shut, 1 - .3 * shut), TAN, q(span(f, .3, .9), 6) * .85)
    husk.globalCompositeOperation = 'source-atop'
    husk.fillStyle = f < OUT + .5 ? PALE : HOLLOW
    if (gap) husk.fillRect(MID - wide, MID - 3, 1 + 2 * wide, Math.round(8 * span(f, NEAR + .1, OUT)))
    scene.drawImage(husk.canvas, X + (f > .8 && f < NEAR + .3 ? Math.round(f * 24) % 2 * 2 - 1 : 0), Y)
    const rise = Math.round(RISE * ease(span(f, OUT, FREE))) - DEEP, up = Math.round(span(t, LIFT, DONE) ** 2 * 110)
    if (f >= OUT) {
      const beat = (f - 3) * 3 % 1, pump = clamp(Math.floor((f - 3) * 3) / 3 + ease(Math.min(1, beat * 2)) / 3), grow = f < 3 ? 0 : pump + (f < OPEN && beat > .5 ? .04 : 0)
      const flap = f > OPEN + .1 ? q(Math.sin((f - OPEN - .1) * 34) * .9, 4) : 0, sway = f < FREE ? q(Math.sin((f - OUT) * 9) * (1 - span(f, FREE - .4, FREE)), 2) : 0
      const glow = f >= OPEN && f < OPEN + .1 ? .9 : q(1 - span(f, 3.2, OPEN), 6) * .55
      const fly = tinted(pose(q(.3 + .7 * Math.min(1.04, grow), 25), q(1 - ease(span(f, 3.1, OPEN - .2)), 8), q(.55 + .45 * ease(span(f, 3, OPEN - .2)), 8), flap, sway), glow > .85 ? '#fff' : PALE, glow)
      scene.save()
      scene.beginPath()
      scene.rect(0, 0, SW, CUT)
      scene.clip()
      scene.drawImage(fly.canvas, X, Y - rise - up)
      scene.restore()
      scene.fillStyle = '#fff'
      for (const [dx, dy, wait] of GLINTS) {
        const k = Math.floor((f - OPEN - wait) / STEP), gx = X + MID + dx, gy = Y - rise + MID + dy
        if (k < 0 || k > 3) continue
        scene.fillRect(gx, gy, 1, 1)
        if (k === 1 || k === 2) scene.fillRect(gx - 1, gy, 3, 1), scene.fillRect(gx, gy - 1, 1, 3)
      }
    }
    if (f >= OPEN && f < OPEN + .17) {
      scene.globalAlpha = .2
      scene.fillRect(0, 0, SW, SH)
      scene.globalAlpha = 1
    }
    const near = f >= NEAR && f < FAR, top = clamp(Y + MID - Math.max(0, rise) - 17, 0, SH / 2)
    g.globalAlpha = span(t, 0, .3) * (1 - span(t, DONE - .35, DONE))
    g.imageSmoothingEnabled = false
    if (near) g.drawImage(scene.canvas, SW / 4, top, SW / 2, SH / 2, 0, 0, W, H)
    else g.drawImage(scene.canvas, 0, 0, W, H)
    g.globalAlpha = 1
  },
}
