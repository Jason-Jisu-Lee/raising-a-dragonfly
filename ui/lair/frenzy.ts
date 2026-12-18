import { clamp } from '../../core/math/clamp'
import { num } from '../../core/math/num'
import { own, save } from '../../core/save/save'
import type { Ctx } from '../../core/screen/canvas'
import { DF } from '../../data/dragonfly/body'
import { FIGHT, FRENZY } from '../../data/dragonfly/fight'
import { FLY } from '../../data/dragonfly/flight'
import { PREY } from '../../data/enemies/enemies'
import { UI } from '../../data/look/palette'
import { ease } from '../../world/creatures/blow'
import { drawPrey } from '../../world/creatures/draw'
import type { Prey } from '../../world/creatures/prey'
import { wear } from '../../world/dragonfly/sprite/sheet'
import { text } from '../text/text'
import { quarry } from './bled'

const MID = 60, A = 46, B = 116, IN = .9, MOVE = .6, SLIDE = 10, GLIDE = .6, GONE = .12, CHEW = .55, LOW = Math.round(MID + FLY.height * .7), N = [0, 1, 2]
const KILL = IN + 2 * FIGHT.bite, CATCH = KILL + MOVE, FAST = FIGHT.bite / FRENZY.speed, BITES = [N.map(i => IN + i * FIGHT.bite), N.map(i => CATCH + i * FAST)]
export const FRENZIED = CATCH + 2 * FAST + .8

export function frenzy(g: Ctx, t: number) {
  const kind = quarry(), k = PREY[kind], mouth = DF.mouth * DF.scale + k.len / 2, n = DF.flapFrames
  const out = (s: number) => SLIDE * (1 - (1 - clamp(s / GLIDE)) ** 2)
  const fx = t < IN ? -14 + (A - mouth + 14) * t / IN : t < KILL ? A - mouth + out(t - IN) : t < CATCH ? A - mouth + SLIDE + (B - A - SLIDE) * ease((t - KILL) / MOVE) : B - mouth + out(t - CATCH)
  const bugs = BITES.map((hits, i) => {
    const done = hits.filter(b => t >= b).length, end = hits.at(-1)!, held = done > 0, x = [A, B][i]
    if (t >= end + GONE) return null
    return { kind, x: held ? fx + mouth : x, y: held ? MID + FLY.height * .7 : MID + Math.sin(t * 3 + i) * 2 + k.h * .7, h: held ? FLY.height : k.h, ang: i ? -.4 : .4, hp: k.hp * (1 - done / hits.length), wings: t < end, flash: hits.some(b => t >= b && t < b + .1) ? 1 : 0, seed: .3 + i } as Prey
  }).filter(Boolean) as Prey[]
  const hits = BITES.find(h => t >= h[0] && t < h.at(-1)! + GONE), last = hits?.filter(b => t >= b).at(-1) ?? 0, rate = t >= KILL && t < KILL + FRENZY.time ? FRENZY.speed : 1
  const [fly, shade] = wear(save.color)(DF.headings / 4, Math.floor(t * FLY.beat * n * (hits ? 1.3 : 1)) % n, hits ? 1 + +(FIGHT.bite - (t - last) * rate > FIGHT.bite * CHEW) : 0), half = fly.width >> 1
  for (const p of bugs) drawPrey(g, p, t, true)
  g.drawImage(shade, Math.round(fx + FLY.height * .45) - half, LOW - half)
  for (const p of bugs) drawPrey(g, p, t)
  g.drawImage(fly, Math.round(fx) - half, MID - half)
  for (const b of BITES.flat()) {
    const s = t - b, x = b <= KILL ? A + out(b - IN) : B + out(b - CATCH)
    if (s >= 0 && s < .7) text(g, num(own('power')), Math.round(x), Math.round(MID - 12 - s * 22), UI.text, 'c', UI.panel)
  }
}
