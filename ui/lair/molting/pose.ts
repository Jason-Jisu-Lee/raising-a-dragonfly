import { save } from '../../../core/save/save'
import { ctx, mk } from '../../../core/screen/canvas'
import { DF } from '../../../data/dragonfly/body'
import { MOLTSET } from '../../../data/look/moltset'
import { look } from '../../../world/dragonfly/sprite/look'
import { size, sprite } from '../../../world/dragonfly/sprite/sprite'

const KINDS = ['fore', 'hind'] as const, KEEP = { fore: { ...DF.fore }, hind: { ...DF.hind } }, BACK = { fore: 1.25, hind: 1.35 }
const made = new Map<string, HTMLCanvasElement>()
let back: HTMLCanvasElement | undefined

export const S = size(DF.scale)

export function pose(len: number, fold: number, wide: number, flap = 0, lean = 0) {
  const key = [save.color, len, fold, wide, flap, lean].join()
  if (made.has(key)) return made.get(key)!
  for (const k of KINDS) Object.assign(DF[k], { L: KEEP[k].L * len, sweep: KEEP[k].sweep + (BACK[k] - KEEP[k].sweep) * fold, chord: KEEP[k].chord * wide })
  const c = sprite(0, flap, flap, look(save.color), DF.lift, 0, DF.scale, true, lean).p.done()
  for (const k of KINDS) Object.assign(DF[k], KEEP[k])
  made.set(key, c)
  return c
}

export const fresh = () => made.clear()

export function set() {
  if (back) return back
  const [keys, rows] = MOLTSET, g = ctx(back = mk(rows[0].length, rows.length))
  rows.forEach((r, y) => [...r].forEach((ch, x) => {
    g.fillStyle = keys[ch.charCodeAt(0) - 97]
    g.fillRect(x, y, 1, 1)
  }))
  return back
}
