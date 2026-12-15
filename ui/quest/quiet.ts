import { ctx, mk } from '../../core/screen/canvas'
import { UI } from '../../data/look/palette'
import { H, W } from '../../data/look/screen'
import { text } from '../text/text'
import { swell, type Look } from './look'

const IN = 1.2, HOP = [1, 2, 2, 2, 1, 1], tmp = ctx(mk(W, H))

export const quiet: Look = (g, a, c, _, draw, s, got) => {
  const up = HOP[Math.floor(c * 30)] ?? 0
  if (a < IN) {
    tmp.clearRect(0, 0, W, H)
    draw(tmp, 0, up)
    g.globalAlpha = a / IN
    g.drawImage(tmp.canvas, 0, 0)
  } else draw(g, 0, up)
  g.globalAlpha = swell(c, .05, .15, .5)
  if (s.n > 1) text(g, `${got} / ${s.n}`, s.cx, s.cy - up, UI.text)
  g.globalAlpha = 1
}
