import { clamp } from '../../core/math/clamp'
import type { Ctx } from '../../core/screen/canvas'
import { UNKNOWN as U } from '../../data/game/unknown'
import { H, W } from '../../data/look/screen'
import { R, strange } from '../../world/unknown/look'
import { slash } from '../../world/unknown/slash'
import type { Flyer } from './world'
import { AT } from './words'

export function hunt(spot: (f: Flyer) => number[], img: (f: Flyer) => HTMLCanvasElement) {
  let fx = slash(), on = false, x = 0, y = 0, ox = 0, oy = 0, ang = 0, n = 0, k = 0, lit = -9, last = -1, prey: Flyer | undefined
  const far = (f: Flyer) => Math.hypot(spot(f)[0] - ox, spot(f)[1] - oy)
  return {
    reset: () => void ([fx, on, k, lit, last, prey] = [slash(), false, 0, -9, -1, undefined]),
    took: () => last,
    step(crew: Flyer[], u: number, dt: number) {
      fx.step(dt)
      if (u < 0) return
      if (!on) {
        const left = Math.random() < .5
        ;[on, n, x, y, ang] = [true, crew.length, left ? -R : W + R, U.edge + Math.random() * (H - U.edge * 2), left ? 0 : Math.PI]
        ;[ox, oy] = [x, y]
      }
      while (k < n) {
        prey ??= crew.filter(f => !f.dead).sort((a, b) => far(a) - far(b))[0]
        const each = AT.kill / n, p = clamp((u - k * each) / each), [tx, ty] = spot(prey)
        ;[x, y, ang] = [ox + (tx - ox) * p * p, oy + (ty - oy) * p * p, Math.atan2(ty - oy, tx - ox)]
        if (p < 1) return
        fx.cut(tx, ty, ang, img(prey))
        prey.dead = true
        if (u - lit >= AT.blink) lit = u
        ;[ox, oy, prey, k, last] = [tx, ty, undefined, k + 1, u]
      }
      x += Math.cos(ang) * U.speed * 2 * dt
      y += Math.sin(ang) * U.speed * 2 * dt
    },
    draw(g: Ctx, t: number, u: number) {
      const glow = U.flash - (u - lit)
      fx.under(g)
      if (on) strange(g, x, y, t)
      fx.over(g)
      if (glow <= 0) return
      g.globalAlpha = Math.min(.5, glow * 3.5)
      g.fillStyle = '#ffffff'
      g.fillRect(0, 0, W, H)
      g.globalAlpha = 1
    },
  }
}
