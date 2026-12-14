import { turn } from '../../core/math/angle'
import type { Ctx } from '../../core/screen/canvas'
import { DF } from '../../data/dragonfly/body'
import { FLY } from '../../data/dragonfly/flight'
import type { Kind } from '../../data/enemies/enemies'
import { drawPrey } from '../../world/creatures/draw'
import { top } from '../../world/creatures/ghost'
import type { Prey } from '../../world/creatures/prey'
import { wear } from '../../world/dragonfly/sprite/sheet'
import { place, where } from '../../world/place/place'

where.stage = 2
const PATHS: [Kind, number, number, number, number][] = [['wasp', 250, 150, 80, 40], ['hornet', 420, 220, 70, 36], ['cicada', 330, 110, 60, 24]]
const FAST = FLY.top * FLY.dash, look = wear('azure')

const bug = (kind: Kind, seed: number) => {
  const p: Prey = { kind, x: 0, y: 0, h: 12, ang: 0, hp: 1, mend: 0, calm: 0, fights: false, struck: false, wings: true, gold: false, flash: 0, seed, age: 0, gx: 0, gy: 0, wait: 0, fear: 0, tired: 0, free: 0, bleed: 0, vx: 0, vy: 0 }
  p.hp = top(p)
  return p
}
const path = (i: number, t: number) => {
  const [, cx, cy, rx, ry] = PATHS[i]
  return [cx + rx * Math.sin(t * .35 + i * 2), cy + ry * Math.sin(t * .5 + i * 3)]
}
const orbit = (i: number, t: number) => {
  const [x, y] = path(i % 3, t - .4), a = t * 1.6 + i * 2.4, far = 1 + (i / 3 | 0) * .2
  return [x + Math.cos(a) * 26 * far, y + Math.sin(a) * 18 * far]
}

export type Flyer = { x: number; y: number; ang: number; v: number; dead: boolean }

const pose = (f: Flyer, t: number) => look((Math.round((f.ang + Math.PI / 2) / (2 * Math.PI) * DF.headings) % DF.headings + DF.headings) % DF.headings, Math.floor(t * FLY.beat * DF.flapFrames) % DF.flapFrames)
export const spot = (f: Flyer) => [f.x, f.y - FLY.height * .7]
export const sprite = (f: Flyer, t: number) => pose(f, t)[0]

export function world() {
  const prey = PATHS.map(([k], i) => bug(k, i * .37))
  let crew: Flyer[] = [], flee = false
  return {
    flee: () => void (flee = true),
    reset: (n: number) => void ([flee, crew] = [false, Array.from({ length: n }, () => ({ x: 0, y: 0, ang: 0, v: 0, dead: false }))]),
    gone: () => crew.every(f => f.x < -FLY.gone),
    alive: () => crew.filter(f => !f.dead),
    step(t: number, dt: number) {
      prey.forEach((p, i) => {
        const [x, y] = path(i, t), [nx, ny] = path(i, t + .05)
        Object.assign(p, { x, y, ang: Math.atan2(ny - y, nx - x) })
      })
      crew.forEach((f, i) => {
        if (flee) {
          f.ang = turn(f.ang, Math.PI, FLY.swing * dt)
          f.v = Math.min(FAST, f.v + FAST * 2 * dt)
          return void (f.x += Math.cos(f.ang) * f.v * dt, f.y += Math.sin(f.ang) * f.v * dt)
        }
        const [x, y] = orbit(i, t), [nx, ny] = orbit(i, t + .05)
        Object.assign(f, { x, y, ang: Math.atan2(ny - y, nx - x), v: Math.hypot(nx - x, ny - y) / .05 })
      })
    },
    draw(g: Ctx, t: number) {
      const { art, roof } = place(), poses = crew.filter(f => !f.dead).map(f => [f, ...pose(f, t)] as const)
      g.drawImage(art, 0, 0)
      for (const p of prey) drawPrey(g, p, t, true)
      for (const [f, , sh] of poses) g.drawImage(sh, Math.round(f.x + FLY.height * .45) - (sh.width >> 1), Math.round(f.y) - (sh.width >> 1))
      for (const p of prey) drawPrey(g, p, t)
      for (const [f, spr] of poses) g.drawImage(spr, Math.round(f.x) - (spr.width >> 1), Math.round(spot(f)[1]) - (spr.width >> 1))
      if (roof) g.drawImage(roof, 0, 0)
    },
  }
}
