import { save } from '../../core/save/save'
import type { Ctx } from '../../core/screen/canvas'
import { DF } from '../../data/dragonfly/body'
import { FLY } from '../../data/dragonfly/flight'
import { BODY, dragon, STEPS, type Traits } from './looks'

const Z = 3, MID = 3.65, made = new Map<string, ReturnType<typeof dragon>>()

export function shape(x: number, y: number, big: boolean, t: number) {
  const k = DF.scale * (big ? BODY : 1) * Z, cx = Math.round(x), cy = Math.round(y - MID * k), up = Math.round(Math.sin(t * 1.7) * 3), top = cy - up
  return { cx, cy, up, wing: [cx + Math.round(2.4 * k), top], fang: [cx, top - Math.round(3.4 * k)], tail: top + Math.round(10.6 * k) }
}

export function fly(g: Ctx, { cx, cy, up }: ReturnType<typeof shape>, tr: Traits, t: number) {
  const key = [tr.body, tr.wings, tr.fangs].join(), n = DF.flapFrames
  if (!made.has(key)) made.set(key, dragon(save.color, tr))
  const [spr, sh] = made.get(key)!(0, Math.floor(t * FLY.beat * n) % n, 0, Math.floor(t * STEPS / 2) % STEPS), S = spr.width * Z
  g.imageSmoothingEnabled = false
  g.drawImage(sh, cx - S / 2 + Math.round(FLY.height * .45 * Z), cy - S / 2 + Math.round(FLY.height * .7 * Z), S, S)
  g.drawImage(spr, cx - S / 2, cy - S / 2 - up, S, S)
}
