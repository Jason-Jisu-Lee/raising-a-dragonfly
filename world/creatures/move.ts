import { turn } from '../../core/math/angle'
import { clamp } from '../../core/math/clamp'
import { vnoise } from '../../core/math/noise'
import { H, W } from '../../data/look/screen'
import { PREY } from '../../data/enemies/enemies'
import { MOVES, SWING } from '../../data/enemies/moves'
import { GHOST } from '../../data/game/ghost'
import { SWARM } from '../../data/game/map'
import { place } from '../place/place'
import { errand, type Prey } from './prey'

const R = Math.random

export function move(p: Prey, dt: number, t: number, tx: number, ty: number) {
  const k = PREY[p.kind], walk = MOVES[k.shape]?.walk, quick = p.ghost ? GHOST.speed : 1
  p.swing = Math.min(1, (p.swing ?? 1) + dt / SWING.time)
  p.free -= dt
  p.fear -= dt
  p.tired -= dt
  if (k.zone === 'swarm') {
    const far = 1 + 9 * Math.exp(-p.age * 1.6), u = t * quick, n = (o: number) => (vnoise(u * 1.4 + p.seed * 50, o, 3) - .5) * 2 * SWARM.r * far
    const x = p.gx + (vnoise(u * .12 + p.gx, 1, 8) - .5) * SWARM.drift * 2 + n(0), y = p.gy + (vnoise(u * .12 + p.gx, 5, 8) - .5) * SWARM.drift + n(7) * .7, m = p.pin ?? 0
    if (m && m < 1) p.pin = Math.max(0, m - dt * 2)
    p.x = x + (p.x - x) * m
    p.y = y + (p.y - y) * m
    p.h = k.h + Math.sin(t * 3 + p.seed * 9) * 2
    return false
  }
  if (k.stay && p.age > k.stay) [p.gx, p.gy] = [p.x < W / 2 ? -60 : W + 60, p.y]
  const free = p.stray || p.pass, sit = free ? 0 : k.sit, land = !free
  const dx = p.x - tx, dy = p.y - ty, near = Math.hypot(dx, dy), gd = Math.hypot(p.gx - p.x, p.gy - p.y), sat = !!sit && p.wait > 0 && gd < 4 + k.spot
  if (near < k.flee * (sat ? .7 : 1) && p.tired <= 0) {
    const a = Math.atan2(dy, dx) + (R() < .5 ? 1 : -1) * (1 + R() * .6)
    p.fear = k.wind
    p.tired = k.wind + k.tire * (.5 + R())
    p.wait = 0
    if (k.dodge) [p.gx, p.gy, p.ang] = [clamp(p.x + Math.cos(a) * k.dodge, 12, W - 12), clamp(p.y + Math.sin(a) * k.dodge, 24, H - 8), a]
  }
  let want = Math.atan2(p.gy - p.y, p.gx - p.x), sp = k.speed * (sit ? Math.min(1, .25 + gd / 24) : 1), low = false
  if (!k.dodge && (p.fear > 0 || near < k.flee * 1.5)) {
    let reach = k.cover
    want = Math.atan2(dy, dx)
    sp = p.fear > 0 ? k.fast : k.speed
    for (const [cx, cy] of place().cover) {
      const d = Math.hypot(cx - p.x, cy - p.y)
      if (d < reach && (cx - p.x) * dx + (cy - p.y) * dy > 0) [reach, want] = [d, Math.atan2(cy - p.y, cx - p.x)]
    }
    if (k.cover && reach < 5) return true
  } else if (p.fear > 0) sp = k.fast
  else if (sat) {
    sp = k.crawl
    low = land
    if (gd < k.spot) want += Math.PI / 2
    if ((p.wait -= dt) <= 0) errand(p)
  } else if (gd < (sit ? 4 : 16)) {
    if (sit) p.wait = k.rest ? sit + R() * k.rest : sit * (.5 + R())
    else errand(p)
  } else if (walk && land && gd < SWING.near && !place().wet(p.x, p.y)) [low, sp] = [true, walk]
  else low = land && gd < 16
  if (sp) {
    p.ang = turn(p.ang, want + (vnoise(t * 3, p.seed * 99, 3) - .5) * 2 * k.jink, k.turn * dt)
    sp *= quick * (.75 + .5 * vnoise(t * 2, p.seed * 31, 4)) * dt
    p.x += Math.cos(p.ang) * sp
    p.y += Math.sin(p.ang) * sp
  }
  p.h += ((low ? 2 : k.h + Math.sin(t * 3 + p.seed * 9) * 2) - p.h) * Math.min(1, dt * 7)
  return p.x < -24 || p.x > W + 24 || p.y < -24 || p.y > H + 24
}
