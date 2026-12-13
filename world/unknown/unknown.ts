import { turn, wrap } from '../../core/math/angle'
import { save } from '../../core/save/save'
import type { Ctx } from '../../core/screen/canvas'
import { QUESTS } from '../../data/game/quests'
import { UNKNOWN as U } from '../../data/game/unknown'
import { H, W } from '../../data/look/screen'
import { wear } from '../dragonfly/sprite/sheet'
import type { Member } from '../hunt/sim'
import { R, strange } from './look'
import { slash } from './slash'

const spot = (m: Member) => [m.fly.x, m.fly.y - m.fly.h * .7]

export function unknown(warn: () => void) {
  let phase = 0, x = 0, y = 0, ang = 0, t = 0, was = 0, lead = 0, still = 0
  const fx = slash(), due = () => !U.off && save.quest > QUESTS.findIndex(q => q.kind === U.after)
  return {
    step(crew: Member[], dt: number, lap: number, safe: boolean) {
      t += dt
      fx.step(dt)
      if (!lead || lap < was) lead = U.warn[0] + Math.random() * (U.warn[1] - U.warn[0])
      was = lap
      if (lap < U.at - lead) phase = 0
      if (!phase && lap >= U.at - lead && due()) phase = 1, warn()
      if (phase === 1 && lap >= U.at) {
        const left = Math.random() < .5
        ;[phase, x, y, ang, still] = [2, left ? -R : W + R, U.edge + Math.random() * (H - U.edge * 2), left ? 0 : Math.PI, U.linger]
      }
      if (phase < 2 || phase > 3) return
      if (phase === 2 && (still -= dt) > 0) return void (x += ((x < W / 2 ? U.peek : W - U.peek) - x) * Math.min(1, dt * 2))
      const prey = crew.filter(m => !m.away).reduce<Member | null>((a, m) => !a || Math.hypot(spot(m)[0] - x, spot(m)[1] - y) < Math.hypot(spot(a)[0] - x, spot(a)[1] - y) ? m : a, null)
      if (prey) ang = wrap(turn(ang, Math.atan2(spot(prey)[1] - y, spot(prey)[0] - x), U.turn * dt))
      else phase = 3
      x += Math.cos(ang) * U.speed * dt
      y += Math.sin(ang) * U.speed * dt
      if (phase === 3 && (x < -R * 2 || x > W + R * 2 || y < -R * 2 || y > H + R * 2)) phase = 4
      if (safe || !prey || Math.hypot(spot(prey)[0] - x, spot(prey)[1] - y) > U.bite) return
      fx.cut(spot(prey)[0], spot(prey)[1], ang, wear(save.color)(prey.fly.heading, prey.fly.frame)[0])
      prey.die()
    },
    draw(g: Ctx) {
      fx.under(g)
      if (phase === 2 || phase === 3) strange(g, x, y, t)
      fx.over(g)
      if (!fx.flash()) return
      g.globalAlpha = Math.min(.5, fx.flash() * 3.5)
      g.fillStyle = '#ffffff'
      g.fillRect(0, 0, W, H)
      g.globalAlpha = 1
    },
  }
}
