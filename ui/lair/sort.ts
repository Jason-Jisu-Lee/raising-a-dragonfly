import { save, store } from '../../core/save/save'
import type { Ctx } from '../../core/screen/canvas'
import { UI } from '../../data/look/palette'
import { frame } from '../parts/frame'
import { icon } from '../parts/icons'
import { text, width } from '../text/text'

const SAY = 'Sort', WAYS = ['Order', 'Cost'], HIDE = 'Hide Completed', H = 13, PAD = 5, BOX = 11, GAP = 4

export function sorter(x: number, r: number, y: number, k: 'cheap' | 'thrift' = 'cheap') {
  const ws = WAYS.map(w => width(w) + PAD * 2), sx = x + width(SAY) + GAP + 1, cx = r - width(HIDE) - GAP - BOX
  const spots = [[sx, ws[0]], [sx + ws[0] - 1, ws[1]], [cx, r - cx]]
  const at = (px: number, py: number) => py >= y && py < y + H ? spots.findIndex(([bx, w]) => px >= bx && px < bx + w) : -1
  return {
    at,
    live: (i: number) => i === 2 || i >= 0 && +save[k] !== i,
    flip(i: number) {
      if (i === 2) save.all = !save.all
      else save[k] = !!i
      store()
    },
    draw(g: Ctx, hot: number) {
      text(g, SAY, x, y + 10, UI.dim)
      WAYS.forEach((w, i) => {
        const [bx] = spots[i], on = +save[k] === i
        frame(g, bx, y, ws[i], H, false)
        g.fillStyle = UI.line
        if (on) g.fillRect(bx + 1, y + 1, ws[i] - 2, H - 2)
        text(g, w, bx + ws[i] / 2, y + 10, on ? UI.text : hot === i ? UI.gold : UI.dim, 'c')
      })
      frame(g, cx, y + 1, BOX, BOX, hot === 2)
      if (!save.all) icon(g, 'tick', cx + 2, y + 4, UI.text)
      text(g, HIDE, cx + BOX + GAP, y + 10, hot === 2 ? UI.gold : save.all ? UI.dim : UI.text)
    },
  }
}
