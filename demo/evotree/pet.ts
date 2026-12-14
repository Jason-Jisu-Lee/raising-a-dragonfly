import { between } from '../../core/math/between'
import { clamp } from '../../core/math/clamp'
import { DF } from '../../data/dragonfly/body'
import { CM, DEG, FLY } from '../../data/dragonfly/flight'
import { BASE, STAT } from '../../data/dragonfly/stats'
import { H, W } from '../../data/look/screen'
import { flight } from '../../world/dragonfly/flight'
import { place } from '../../world/place/place'
import { GAIN } from './data'

type At = { x: number; y: number }
const SIT = [3, 5], HOP = [50, 150], PAD = 40, LAND = 36, UP = 2, MID = 3.65 * DF.scale, far = (p: At, q: At) => Math.hypot(p.x - q.x, p.y - q.y)

export function pet(vw: number, vh: number) {
  const spots = place().perches.filter(p => p.x > PAD && p.x < W - PAD && p.y > PAD && p.y < H - PAD), mid = { x: W / 2, y: H / 2 }
  let at = spots.reduce((a, b) => far(b, mid) < far(a, mid) ? b : a), sit = between(SIT)
  const f = Object.assign(flight(at.x, at.y), { perched: true, base: at.h, h: at.h }), cam = { x: at.x, y: at.y }
  Object.assign(STAT, BASE)
  return (dt: number, t: number, wings: number) => {
    const d = far(f, at), ease = Math.min(1, dt * 8)
    STAT.turn = 1 + wings * GAIN.turn / DEG
    f.pace = wings * GAIN.speed * CM
    if (!f.perched && d < 2) Object.assign(f, { perched: true, speed: 0, base: at.h }), sit = between(SIT)
    if (!f.perched) f.seek(at.x, at.y, f.top() * FLY.cruise, dt, at.h + (FLY.height - at.h) * clamp((d - 2) / LAND))
    else if ((sit -= dt) > 0) [f.x, f.y] = [f.x + (at.x - f.x) * ease, f.y + (at.y - f.y) * ease]
    else {
      const pool = spots.filter(p => far(p, at) > HOP[0] && far(p, at) < HOP[1]), next = pool.length ? pool : spots.filter(p => p !== at)
      at = next[Math.random() * next.length | 0] ?? at
      f.perched = false
    }
    f.step(dt, t)
    const k = Math.min(1, dt * 8), lead = f.speed * .1 - MID, tx = f.x + Math.cos(f.ang) * lead, ty = f.y - f.h * .7 + Math.sin(f.ang) * lead - UP
    cam.x = clamp(cam.x + (tx - cam.x) * k, vw / 2, W - vw / 2)
    cam.y = clamp(cam.y + (ty - cam.y) * k, vh / 2, H - vh / 2)
    return { f, cam }
  }
}
