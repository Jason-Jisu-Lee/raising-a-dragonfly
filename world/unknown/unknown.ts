import { clamp } from '../../core/math/clamp'
import { past } from '../../core/save/armed'
import { save } from '../../core/save/save'
import type { Ctx } from '../../core/screen/canvas'
import { UNKNOWN as U } from '../../data/game/unknown'
import { H, W } from '../../data/look/screen'
import { wear } from '../dragonfly/sprite/sheet'
import type { Member } from '../hunt/sim'
import { R, strange } from './look'
import { slash } from './slash'

const spot = (m: Member) => [m.fly.x, m.fly.y - m.fly.h * .7]

export function unknown() {
  let phase = 0, x = 0, y = 0, ox = 0, oy = 0, ang = 0, t = 0, was = 0, lap = 0, gap = 0, seen = 0, come = 0, each = 0, u = 0, lit = -9, prey: Member | undefined
  const fx = slash(), due = () => !U.off && past(U.after), far = (m: Member) => Math.hypot(spot(m)[0] - x, spot(m)[1] - y)
  function idle(dt: number) {
    t += dt
    fx.step(dt)
    if (phase !== 3) return
    x += Math.cos(ang) * U.speed * 2 * dt
    y += Math.sin(ang) * U.speed * 2 * dt
    if (x < -R * 2 || x > W + R * 2 || y < -R * 2 || y > H + R * 2) phase = 4
  }
  return {
    idle,
    since: () => phase ? lap - seen : -1,
    here: () => phase > 1,
    left: () => due() ? Math.max(0, (phase ? come : Math.max(U.at, lap) + gap) - lap) : -1,
    step(crew: Member[], dt: number, now: number, safe: boolean) {
      idle(dt)
      if (!gap || now < was) [gap, phase] = [U.gap[0] + Math.random() * (U.gap[1] - U.gap[0]), 0]
      was = lap = now
      if (!due()) return void (phase = 0)
      if (!phase && lap >= U.at) [phase, seen, come] = [1, lap, lap + gap]
      if (phase === 1 && lap >= come) {
        const left = Math.random() < .5
        ;[phase, x, y, ang, u, prey] = [2, left ? -R : W + R, U.edge + Math.random() * (H - U.edge * 2), left ? 0 : Math.PI, 0, undefined]
        each = U.kill / Math.max(1, crew.filter(m => !m.away).length)
      }
      if (phase !== 2 || safe) return
      u += dt
      for (;;) {
        if (!prey || prey.away || !crew.includes(prey)) [prey, ox, oy] = [crew.filter(m => !m.away).sort((a, b) => far(a) - far(b))[0], x, y]
        if (!prey) return void (phase = 3)
        const p = clamp(u / each), [tx, ty] = spot(prey), last = crew.length < 2
        ;[x, y, ang] = [ox + (tx - ox) * p * p, oy + (ty - oy) * p * p, Math.atan2(ty - oy, tx - ox)]
        if (p < 1) return
        fx.cut(tx, ty, ang, wear(save.color)(prey.fly.heading, prey.fly.frame)[0])
        prey.die()
        if (t - lit >= U.blink) lit = t
        ;[u, prey] = [u - each, undefined]
        if (last) return void (phase = 3)
      }
    },
    draw(g: Ctx) {
      const glow = U.flash - (t - lit)
      fx.under(g)
      if (phase === 2 || phase === 3) strange(g, x, y, t)
      fx.over(g)
      if (glow <= 0) return
      g.globalAlpha = Math.min(.5, glow * 3.5)
      g.fillStyle = '#ffffff'
      g.fillRect(0, 0, W, H)
      g.globalAlpha = 1
    },
  }
}
