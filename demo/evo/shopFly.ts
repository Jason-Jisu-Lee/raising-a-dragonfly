import { save } from '../../core/save/save'
import type { Ctx } from '../../core/screen/canvas'
import { DF } from '../../data/dragonfly/body'
import { FLY } from '../../data/dragonfly/flight'
import { UI } from '../../data/look/palette'
import { panel } from '../../ui/parts/panel'
import { text, width } from '../../ui/text/text'
import { wear } from '../../world/dragonfly/sprite/sheet'

const Z = 3, GROW = 1.15, MID = 3.65

export function shape(x: number, y: number, big: boolean, t: number) {
  const K = DF.scale * (big ? GROW : 1), k = K * Z, cx = Math.round(x), cy = Math.round(y - MID * k), up = Math.round(Math.sin(t * 1.7) * 3), top = cy - up
  return { K, cx, cy, up, wing: [cx - Math.round(2.4 * k), top], fang: [cx, top - Math.round(3.4 * k)], tail: top + Math.round(10.6 * k) }
}

export function fly(g: Ctx, { K, cx, cy, up }: ReturnType<typeof shape>, t: number) {
  const n = DF.flapFrames, [spr, sh] = wear(save.color, K)(0, Math.floor(t * FLY.beat * n) % n), S = spr.width * Z
  g.imageSmoothingEnabled = false
  g.drawImage(sh, cx - S / 2 + Math.round(FLY.height * .45 * Z), cy - S / 2 + Math.round(FLY.height * .7 * Z), S, S)
  g.drawImage(spr, cx - S / 2, cy - S / 2 - up, S, S)
}

export function mark(g: Ctx, say: string, [px, py]: number[], top: number, low = 0) {
  const w = width(say) + 10, x = Math.max(low, Math.round(px - w / 2)), a = top < py ? top + 17 : py
  g.fillStyle = UI.rare
  g.fillRect(px, a, 1, (top < py ? py : top) - a)
  g.fillRect(px - 1, py - 1, 3, 3)
  panel(g, x, top, w, 17, UI.faint, UI.panel)
  text(g, say, x + 5, top + 12, UI.rare)
}
