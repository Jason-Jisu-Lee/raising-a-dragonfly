import { ctx, mk, type Ctx } from '../../core/screen/canvas'
import { once } from '../../core/math/once'
import { W } from '../../data/look/screen'
import { glyph } from '../text/text'

function line(g: Ctx, str: string, x: number, y: number, s: number) {
  for (const [col, d] of [['#0b1716', 2], ['#ece5d5', 0]] as const) {
    g.fillStyle = col
    ;[...str].forEach((ch, n) => glyph(ch).forEach((row, r) => {
      for (let c = 0; c < 5; c++) if (row >> 4 - c & 1) g.fillRect(x + (n * 6 + c) * s + d, y + r * s + d, s, s)
    }))
  }
}

const WIDE = 214, TALL = 73

export const logo = once(() => {
  const c = mk(WIDE, TALL), g = ctx(c)
  line(g, 'RAISING A', 0, 0, 4)
  line(g, 'DRAGONFLY', 0, 43, 4)
  return c
})

export const LOGO = { x: (W - WIDE) >> 1, y: 20, low: 20 + TALL }
