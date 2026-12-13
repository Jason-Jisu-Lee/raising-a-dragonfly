import type { Ctx } from '../../core/screen/canvas'
import { UI } from '../../data/look/palette'
import { H, W } from '../../data/look/screen'
import { box, panel } from '../../ui/parts/panel'
import { text, width } from '../../ui/text/text'
import { pair, row, type Mark, type State } from './kit'
import { GAINING, GO, KEEP, KEEP_MARKS, KEEPING, LOSE_MARKS, LOSING, NO, TITLE, lose, type Facts } from './words'

const STEP = 14

export function ledger(g: Ctx, f: Facts, s: State) {
  const L = lose(f), w = Math.max(...L.map(width)) + 80, h = 258, x = W - w >> 1, y = H - h >> 1, ix = x + 10, iw = w - 20
  const part = (top: number, head: string, col: string, items: [Mark, string, string?][], ink: string, step = STEP) => {
    const bh = 36 + (items.length - 1) * step
    box(g, ix, top, iw, bh, UI.line, UI.night)
    g.fillStyle = col
    g.fillRect(ix + 1, top + 1, 2, bh - 2)
    text(g, head, ix + 10, top + 13, col)
    items.forEach(([m, say, right], i) => {
      row(g, m, say, ix + 10, top + 25 + i * step, ink)
      if (right) text(g, right, ix + iw - 9, top + 29 + i * step, right[0] === '+' ? UI.rare : UI.text, 'r')
    })
    return top + bh + 5
  }
  panel(g, x, y, w, h, UI.border, UI.panel)
  text(g, TITLE, ix, y + 16, UI.text)
  const a = part(y + 24, GAINING, UI.rare, [['orb', 'Lifeblood earned', f.earned], ['gem', 'Evolution Points', '+' + f.ep]], UI.text)
  const b = part(a, LOSING, UI.foe, L.map((l, i) => [LOSE_MARKS[i], l]), UI.text)
  part(b, KEEPING, UI.life, KEEP.map((l, i) => [KEEP_MARKS[i], l]), UI.dim, 12)
  return pair(g, y + h - 27, s, GO, NO)
}
