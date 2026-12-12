import { ctx, mk } from '../../core/screen/canvas'
import { PREY, type Kind } from '../../data/enemies/enemies'
import { drawPrey } from '../../world/creatures/draw'
import type { Prey } from '../../world/creatures/prey'

const S = 40, H = 8, made = new Map<Kind, HTMLCanvasElement>()

export function critter(kind: Kind) {
  const had = made.get(kind)
  if (had) return had
  const g = ctx(mk(S, S), { willReadFrequently: true })
  drawPrey(g, { kind, x: S / 2, y: S / 2 + H * .7, h: H, ang: -Math.PI / 2, hp: PREY[kind].hp, wings: true, flash: 0, seed: .3 } as Prey, 0)
  const d = g.getImageData(0, 0, S, S).data, on = [...Array(S * S).keys()].filter(i => d[i * 4 + 3]), xs = on.map(i => i % S), ys = on.map(i => i / S | 0)
  const x0 = Math.min(...xs), y0 = Math.min(...ys), c = mk(Math.max(...xs) - x0 + 1, Math.max(...ys) - y0 + 1)
  ctx(c).drawImage(g.canvas, -x0, -y0)
  made.set(kind, c)
  return c
}
