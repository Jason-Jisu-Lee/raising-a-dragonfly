import { turn, wrap } from '../../core/math/angle'
import { between } from '../../core/math/between'
import { clamp } from '../../core/math/clamp'
import { own } from '../../core/save/save'
import { DF } from '../../data/dragonfly/body'
import { BACK, FLY, VARY } from '../../data/dragonfly/flight'
import { H, W } from '../../data/look/screen'
import { fidget } from './fidget'

export function flight(x: number, y: number) {
  const f = { x, y, ang: -Math.PI / 2, speed: 0, base: FLY.height, h: FLY.height, flap: 0, heading: 0, frame: 0, lean: 0, perched: false, out: false, pace: 0 }
  const n = DF.flapFrames, [close, open] = FLY.hover, rest = fidget(f)
  const top = () => FLY.top * own('speed') + f.pace
  let spin = 0, glide = between(VARY.glide), wall = false, away = false, back = false
  const veer = () => Math.min(FLY.turn * own('turn'), top() / FLY.pivot), to: [number, number] = [0, 0]
  const reach = (tx: number, ty: number) => veer() * Math.hypot(tx - f.x, ty - f.y) / (2 * Math.abs(Math.sin(wrap(Math.atan2(ty - f.y, tx - f.x) - f.ang))) + 1e-6)
  const aim = (p: { x: number; y: number; vx: number; vy: number }) => {
    const lead = Math.min(FLY.lead, Math.hypot(p.x - f.x, p.y - f.y) / top())
    to[0] = p.x + p.vx * lead
    to[1] = p.y + p.vy * lead
    return to
  }
  function seek(tx: number, ty: number, max: number, dt: number, th = FLY.height, arc = false, rush = false) {
    const d = Math.hypot(tx - f.x, ty - f.y), want = Math.atan2(ty - f.y, tx - f.x), was = f.ang, rate = veer()
    const keep = rush ? max : Math.min(max, top() * FLY.keep), room = reach(tx, ty)
    const run = keep / rate, ax = f.x + Math.cos(f.ang) * run, ay = f.y + Math.sin(f.ang) * run
    const fore = Math.cos(wrap(want - was))
    back = BACK.on && rush && !wall && d > 2 && (back || d < BACK.near) && (room < keep * (back ? FLY.clear : 1) || fore < (back ? BACK.face : 0))
    away = !back && arc && !wall && d > 2 && room < keep * (away ? FLY.clear : 1) && ax > 0 && ax < W && ay > f.h * .7 && ay < H + f.h * .7
    if (d > 2 && !away) f.ang = turn(f.ang, want, rate * dt * (rush && !wall && !back ? Math.min(1, Math.abs(f.speed) / keep) : 1))
    const off = wrap(want - f.ang), face = Math.max(0, Math.cos(off)), far = clamp((d - close) / (open - close))
    const goal = back ? keep * BACK.pace * Math.min(0, fore) : wall ? keep * FLY.edge : away || rush ? keep : arc ? Math.min(max, d * FLY.arrive, room * FLY.bank) : Math.min(max, d * FLY.arrive, d * rate * FLY.tight / (Math.abs(Math.sin(off)) + 1e-6)) * (face + (1 - face) * far)
    spin += (wrap(f.ang - was) / (dt || 1) / rate - spin) * Math.min(1, dt * 8)
    f.speed += (goal - f.speed) * Math.min(1, dt * (back ? BACK.brake : goal < f.speed ? FLY.brake : FLY.accel * own('speed')))
    f.base += clamp((th - f.base) * Math.min(1, dt * 3), -FLY.climb * dt, FLY.climb * dt)
  }
  return Object.assign(f, {
    top,
    veer,
    reach,
    seek,
    aim,
    chase(p: { x: number; y: number; vx: number; vy: number; h: number }, max: number, dt: number) {
      const [x, y] = aim(p)
      seek(x, y, max, dt, p.h, true, true)
    },
    step(dt: number, t: number) {
      if (f.perched) rest(dt)
      else {
        const pace = f.speed / top(), calm = Math.abs(spin) < VARY.spin
        const x = f.x + Math.cos(f.ang) * f.speed * dt, y = f.y + Math.sin(f.ang) * f.speed * dt
        f.x = clamp(x, f.out ? -99 : 0, f.out ? W + 99 : W)
        f.y = clamp(y, f.h * .7, H + f.h * .7)
        wall = f.x !== x || f.y !== y
        f.flap += dt * FLY.beat * n * (VARY.hover - (VARY.hover - 1) * Math.min(1, pace * 2))
        f.lean = calm ? 0 : Math.sign(spin)
        if ((glide -= dt) < -between(VARY.hold) || !calm || pace < .35) glide = between(VARY.glide)
        f.frame = glide < 0 ? n + 3 : Math.floor(f.flap) % n
      }
      f.heading = (Math.round((f.ang + Math.PI / 2) / (2 * Math.PI) * DF.headings) % DF.headings + DF.headings) % DF.headings
      f.h += (f.base + (f.perched ? 0 : Math.sin(t * 2.1) * FLY.bob) - f.h) * Math.min(1, dt * 10)
    },
  })
}

export type Flight = ReturnType<typeof flight>
