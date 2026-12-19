import { ctx, mk, type Ctx } from '../../core/screen/canvas'
import { once } from '../../core/math/once'
import { glyph } from '../text/text'
import { LOGOS } from '../../data/look/logos'

function line(g: Ctx, str: string, x: number, y: number, s: number) {
  for (const [col, d] of [['#0b1716', 2], ['#ece5d5', 0]] as const) {
    g.fillStyle = col
    ;[...str].forEach((ch, n) => glyph(ch).forEach((row, r) => {
      for (let c = 0; c < 5; c++) if (row >> 4 - c & 1) g.fillRect(x + (n * 6 + c) * s + d, y + r * s + d, s, s)
    }))
  }
}

const plain = once(() => {
  const c = mk(204, 64), g = ctx(c)
  line(g, 'RAISING A', 2, 2, 3)
  line(g, 'DRAGONFLY', 2, 34, 3)
  return c
})

function baked([keys, rows]: typeof LOGOS[number]) {
  const c = mk(Math.max(...rows.map(r => r.length)), rows.length), g = ctx(c)
  rows.forEach((r, y) => [...r].forEach((ch, x) => {
    if (ch === '.') return
    g.fillStyle = keys[ch.charCodeAt(0) - 97]
    g.fillRect(x, y, 1, 1)
  }))
  return c
}

const made: HTMLCanvasElement[] = [], mode = () => (globalThis as { logomode?: number }).logomode ?? 0

export const logo = () => mode() ? made[mode()] ??= baked(LOGOS[mode() - 1]) : plain()

export const spot = (): [number, number] => mode() ? [LOGOS[mode() - 1][2], LOGOS[mode() - 1][3]] : [20, 18]
