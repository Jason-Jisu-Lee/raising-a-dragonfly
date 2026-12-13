import { dither } from '../../core/draw/dither'
import { clamp } from '../../core/math/clamp'
import { ctx, mk, rgb, type Ctx } from '../../core/screen/canvas'
import { UI } from '../../data/look/palette'
import { H, W } from '../../data/look/screen'
import { text } from '../../ui/text/text'
import { AT, left, SAY } from './words'

const D = 12, rim = ctx(mk(W, H)), img = rim.createImageData(W, H), [r, gr, b] = rgb(UI.foe)
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
  const d = Math.min(x, y, W - 1 - x, H - 1 - y)
  if (d >= D || !dither(x, y, (1 - d / D) ** 1.5)) continue
  img.data.set([r, gr, b, 255], (y * W + x) * 4)
}
rim.putImageData(img, 0, 0)

const beat = (p: number, at: number) => Math.max(0, 1 - Math.abs(p - at) / .07)

export function edges(g: Ctx, t: number) {
  const u = t - AT.warn
  if (u < 0 || t >= AT.come) return
  const span = 2 - 1.2 * u / (AT.come - AT.warn), p = u % span / span
  g.globalAlpha = .15 + .5 * Math.max(beat(p, .05), .7 * beat(p, .22))
  g.drawImage(rim.canvas, 0, 0)
  g.globalAlpha = clamp(Math.min(u / AT.slide, (AT.stay - u) / AT.slide))
  text(g, SAY.edge, W / 2, 22, UI.foe, 'c', UI.panel)
  text(g, left(t), W / 2, 34, UI.text, 'c', UI.panel)
  g.globalAlpha = 1
}
