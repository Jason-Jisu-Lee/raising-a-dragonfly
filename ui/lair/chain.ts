import { clamp } from '../../core/math/clamp'
import { num } from '../../core/math/num'
import { own, save } from '../../core/save/save'
import type { Ctx } from '../../core/screen/canvas'
import { DF } from '../../data/dragonfly/body'
import { DART } from '../../data/dragonfly/fight'
import { FLY } from '../../data/dragonfly/flight'
import { PREY } from '../../data/enemies/enemies'
import { UI } from '../../data/look/palette'
import { drawPrey } from '../../world/creatures/draw'
import type { Prey } from '../../world/creatures/prey'
import { span } from '../../world/creatures/span'
import { wear } from '../../world/dragonfly/sprite/sheet'
import { key } from '../parts/key'
import { marks } from '../parts/marks'
import { squeeze } from '../parts/squeeze'
import { pair } from '../text/pair'

const MID = 60, GAP = 46, TILT = 15 * Math.PI / 180, HIT = 1.5, CUE = .86, TURN = .15, PRESS = .1, SLIDE = 12, GLIDE = .6, HOLD = DART.freeze + GLIDE
const k = PREY.fruitfly, MOUTH = DF.mouth * DF.scale + k.len / 2, A = [70, MID], B = [A[0] + SLIDE + GAP * Math.cos(TILT), MID - GAP * Math.sin(TILT)]
const PRE = CUE / (CUE + DART.speed * (1 - CUE)), START = -14, END = A[0] - MOUTH, SPEED = (END - START) * (1 - PRE) / (HIT * (1 - CUE))
const DROP = HIT + HOLD, GO = DROP + TURN, HIT2 = GO + GAP / SPEED, HITS = [[HIT, A], [HIT2, B]] as const
export const CHAIN = HIT2 + 1.1, STREAKS = [[-22, -5, 9], [-28, 1, 13], [-21, 6, 8]]

const pull = (s: number) => SLIDE * (1 - (1 - clamp((s - DART.freeze) / GLIDE)) ** 2), grip = (s: number) => s >= 0 && s < HOLD
const fly = (x: number, y: number, ang: number, flash: number) => ({ kind: 'fruitfly', x, y: y + k.h * .7, h: k.h, ang, hp: k.hp, wings: true, flash, seed: .3 }) as Prey

function streaks(g: Ctx, x: number, y: number, a: number) {
  g.fillStyle = UI.faint
  for (const [dx, dy, len] of STREAKS) for (let i = 0; i < len; i++) g.fillRect(Math.round(x + Math.cos(a) * (dx - i) - Math.sin(a) * dy), Math.round(y + Math.sin(a) * (dx - i) + Math.cos(a) * dy), 1, 1)
}

export function chain(g: Ctx, t: number) {
  const u = t / HIT, first = t < HIT, second = t >= GO && t < HIT2, after = t >= HIT2
  const pace = u < CUE ? u * PRE / CUE : PRE + (u - CUE) / (1 - CUE) * (1 - PRE), a = -TILT * clamp((t - DROP) / TURN)
  const p = t < GO ? 0 : after ? 1 + pull(t - HIT2) / GAP : (t - GO) / (HIT2 - GO)
  const mx = first ? START + (END - START) * pace + MOUTH : A[0] + pull(t - HIT) + (B[0] - A[0] - SLIDE) * p, my = A[1] + (B[1] - A[1]) * p, fx = mx - MOUTH * Math.cos(a), fy = my - MOUTH * Math.sin(a)
  const n = DF.flapFrames, head = (Math.round((a / (Math.PI * 2) + .25) * DF.headings) + DF.headings) % DF.headings, held = grip(t - HIT) || grip(t - HIT2)
  const [sprite, shade] = wear(save.color)(head, Math.floor(t * FLY.beat * n * 1.3) % n, held ? 1 + +(t * 3 % 1 > .5) : 0), half = sprite.width >> 1
  const one = t < HIT ? fly(A[0], A[1] + Math.sin(t * 3) * 2, -1.2, 0) : fly(mx, my, a + Math.PI, +(t < HIT + .1))
  const two = t < HIT2 ? fly(B[0], B[1] + Math.sin(t * 3 + 1) * 2, -2, 0) : fly(mx, my, a + Math.PI, +(t < HIT2 + .1))
  const live = [t < DROP && one, t < HIT2 + HOLD && two].filter(Boolean) as Prey[]
  for (const q of live) drawPrey(g, q, t, true)
  g.drawImage(shade, Math.round(fx + FLY.height * .45) - half, Math.round(fy + FLY.height * .7) - half)
  if (first && u >= CUE || second) streaks(g, fx, fy, a)
  for (const q of live) drawPrey(g, q, t)
  const aim = first ? one : t >= DROP && t < HIT2 ? two : null
  if (aim) {
    const far = Math.hypot(aim.x - mx, aim.y - aim.h * .7 - my)
    marks(g, Math.round(aim.x), Math.round(aim.y - aim.h * .7), squeeze(span(aim), far), UI.foe)
    if (far <= DART.far && (first || t < GO + PRESS)) key(g, Math.round(fx) - 5, Math.round(fy) - 30, 'S', first ? u >= CUE : t >= GO)
  }
  g.drawImage(sprite, Math.round(fx) - half, Math.round(fy) - half)
  for (const [at, [x, y]] of HITS) {
    const s = t - at
    if (s >= 0 && s < .7) pair(g, num(own('power') * 2), num(own('power')) + '+' + num(own('power')), Math.round(x) + 10, Math.round(y - 12 - s * 22))
  }
}
