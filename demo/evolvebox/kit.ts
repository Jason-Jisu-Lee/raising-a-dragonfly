import type { Ctx } from '../../core/screen/canvas'
import { UI } from '../../data/look/palette'
import { badge } from '../../ui/parts/badge'
import { pearl } from '../../ui/parts/icons'
import { box } from '../../ui/parts/panel'
import { text } from '../../ui/text/text'

export type Rect = [x: number, y: number, w: number, h: number]
export type State = { hot: number; down: number }
export type Mark = 'orb' | 'jaws' | 'fly'

const LIT = '#ffb35c', DEEP = '#a54d03', BLOOD = '#3a120c', RIGHT = ['....#..', '....##.', '#######', '....##.', '....#..']

export function art(g: Ctx, x: number, y: number, col: string, k = 1) {
  g.fillStyle = col
  RIGHT.forEach((r, j) => [...r].forEach((c, i) => c === '#' && g.fillRect(x + i * k, y + j * k, k, k)))
}

export function row(g: Ctx, m: Mark, say: string, x: number, cy: number, col: string) {
  if (m === 'orb') pearl(g, x + 6, cy)
  else badge(g, m === 'jaws' ? 'Sharp Jaws' : 'Dragonfly', x, cy - 6)
  text(g, say, x + 18, cy + 4, col)
}

export const look = (s: State, i: number) => s.down === i ? 2 : s.hot === i ? 1 : 0

export function button(g: Ctx, [x, y, w, h]: Rect, say: string, go: boolean, st: number) {
  const dy = st === 2 ? 1 : 0
  if (go) {
    g.fillStyle = BLOOD
    g.fillRect(x + 1, y + h, w - 2, 1)
    box(g, x, y + dy, w, h, st ? UI.gold : LIT, st === 2 ? DEEP : st ? LIT : UI.rare)
  } else box(g, x, y + dy, w, h, st ? UI.border : UI.line, st === 2 ? UI.line : UI.panel)
  text(g, say, x + w / 2, y + dy + (h >> 1) + 4, go ? st === 2 ? '#fff' : UI.panel : st ? UI.text : UI.dim, 'c')
}
