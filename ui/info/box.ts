import type { Ctx } from '../../core/screen/canvas'
import { INFO } from '../../data/game/info'
import { UI } from '../../data/look/palette'
import { hovered } from '../parts/hovered'
import { box } from '../parts/panel'
import { text } from '../text/text'
import { page } from './page'

const X = 234, Y = 28, WIDE = 400, LIST = 88, CAT = 16, SUB = 13, ROWS: [label: string, to: number, y: number, sub: boolean][] = []
let low = 19
INFO.forEach(([cat, sub], i) => {
  if (INFO.findIndex(p => p[0] === cat) === i) ROWS.push([cat, i, low, false]), low += CAT
  if (sub) ROWS.push([sub, i, low - 2, true]), low += SUB
})
const TALL = Math.max(low - 19, ...INFO.flatMap(p => [page(null, p, 0, 0, 0), page(null, p, 0, 0, 1)])) + 16

export function infoBox(icon: (x: number, y: number) => boolean) {
  let shown = false, at = 0, hot = -1
  const row = (x: number, y: number) => x >= X + 4 && x < X + LIST ? ROWS.findIndex(([, , ry, sub]) => y >= Y + ry - 10 && y < Y + ry + (sub ? 3 : 5)) : -1
  const turn = (d: number) => void (at = (at + d + INFO.length) % INFO.length)
  return {
    shown: () => shown,
    open: () => void ([shown, hot] = [true, -1]),
    close: () => void (shown = false),
    hover: (x: number, y: number) => (hot = hovered(row(x, y), hot)) >= 0 || icon(x, y),
    click(x: number, y: number) {
      if (hot >= 0) at = ROWS[hot][1]
      else if (x < X || x >= X + WIDE || y < Y || y >= Y + TALL) shown = false
    },
    key(k: string) {
      if (k === 'ArrowDown' || k === 'ArrowUp') turn(k === 'ArrowDown' ? 1 : -1)
      else if (k === 'Escape') shown = false
      return true
    },
    draw(g: Ctx) {
      if (!shown) return
      box(g, X, Y, WIDE, TALL, UI.gold, UI.panel)
      ROWS.forEach(([label, to, y, sub], i) => {
        const on = sub ? to === at : INFO[to][0] === INFO[at][0]
        if (on && !sub) g.fillStyle = UI.gold, g.fillRect(X + 6, Y + y - 10, 2, 12)
        text(g, label, X + (sub ? 21 : 13), Y + y, on ? UI.gold : i === hot ? UI.border : sub ? UI.dim : UI.text)
      })
      g.fillStyle = UI.line
      g.fillRect(X + LIST, Y + 6, 1, TALL - 12)
      page(g, INFO[at], X + LIST + 10, Y + 19)
    },
  }
}
