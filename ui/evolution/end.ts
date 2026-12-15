import { clamp } from '../../core/math/clamp'
import { ctx, mk, type Ctx } from '../../core/screen/canvas'
import { DEMO } from '../../data/game/demo'
import { UI } from '../../data/look/palette'
import { H, W } from '../../data/look/screen'
import { panel } from '../parts/panel'
import { text, width } from '../text/text'

const HEAD = 'Congratulations!', ROUNDS = 2, SEE = .7, DIM = .3, FADE = 1, BW = Math.max(248, ...DEMO.say.map(l => width(l) + 32)), BH = 84, BX = W - BW >> 1, BY = H - BH >> 1
const half = ctx(mk(W / 2, H / 2)), sheet = ctx(mk(BW, BH))
panel(sheet, 0, 0, BW, BH, UI.border, UI.panel)

export function end(g: Ctx, t: number) {
  half.imageSmoothingEnabled = g.imageSmoothingEnabled = true
  for (let i = ROUNDS; i--;) half.drawImage(g.canvas, 0, 0, W / 2, H / 2), g.drawImage(half.canvas, 0, 0, W, H)
  g.imageSmoothingEnabled = false
  g.fillStyle = '#000'
  g.globalAlpha = DIM
  g.fillRect(0, 0, W, H)
  g.globalAlpha = SEE
  g.drawImage(sheet.canvas, BX, BY)
  g.globalAlpha = 1
  text(g, HEAD, W / 2, BY + 32, UI.gold, 'c', undefined, 2)
  DEMO.say.forEach((l, i) => text(g, l, W / 2, BY + 54 + i * 13, UI.text, 'c'))
  g.globalAlpha = clamp(1 - t / FADE)
  g.fillRect(0, 0, W, H)
  g.globalAlpha = 1
}
