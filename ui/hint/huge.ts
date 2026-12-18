import { dissolve } from '../../core/draw/dissolve'
import { clamp } from '../../core/math/clamp'
import { ctx, mk, type Ctx } from '../../core/screen/canvas'
import { BIRD as B } from '../../data/game/bird'
import { UI } from '../../data/look/palette'
import { H, W } from '../../data/look/screen'
import { text } from '../text/text'
import { box } from './box'

const layer = ctx(mk(W, H))

export function huge(g: Ctx, u: number) {
  if (!B.look || u < 0 || u > B.hold) return
  const a = clamp(Math.min(u / B.edge, (B.hold - u) / B.edge))
  if (B.look === 3) return box(g, [B.say], 26, a)
  layer.clearRect(0, 0, W, H)
  text(layer, B.say, W / 2, B.look === 1 ? H / 2 + 7 : 74, UI.text, 'c', UI.panel, 2)
  dissolve(g, layer.canvas, 0, 0, a)
}
