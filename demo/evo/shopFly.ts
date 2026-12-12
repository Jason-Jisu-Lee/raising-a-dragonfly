import { save } from '../../core/save/save'
import type { Ctx } from '../../core/screen/canvas'
import { DF } from '../../data/dragonfly/body'
import { FLY } from '../../data/dragonfly/flight'
import { dragon, PICK, ZOOM } from './looks'

const Z = 3, MID = 3.65, made = new Map<string, ReturnType<typeof dragon>>()

export function shape(x: number, y: number, big: boolean, t: number) {
  const k = DF.scale * (big ? ZOOM : 1) * Z, cx = Math.round(x), cy = Math.round(y - MID * k), up = Math.round(Math.sin(t * 1.7) * 3), top = cy - up
  return { cx, cy, up, wing: [cx + Math.round(2.4 * k), top], fang: [cx, top - Math.round(3.4 * k)], tail: top + Math.round(10.6 * k) }
}

export function fly(g: Ctx, { cx, cy, up }: ReturnType<typeof shape>, tr: { body: boolean; wings: boolean; fangs: boolean }, t: number) {
  const key = [tr.wings, tr.fangs].join(), n = DF.flapFrames, z = Z * (tr.body ? ZOOM : 1)
  if (!made.has(key)) made.set(key, dragon(save.color, { wings: tr.wings ? PICK : 0, fangs: tr.fangs }))
  const [spr, sh] = made.get(key)!(0, Math.floor(t * FLY.beat * n) % n), S = Math.round(spr.width * z)
  g.imageSmoothingEnabled = false
  const x = cx - (S >> 1), y = cy - (S >> 1)
  g.drawImage(sh, x + Math.round(FLY.height * .45 * z), y + Math.round(FLY.height * .7 * z), S, S)
  g.drawImage(spr, x, y - up, S, S)
}
