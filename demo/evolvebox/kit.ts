import type { Ctx } from '../../core/screen/canvas'
import { UI } from '../../data/look/palette'
import { W } from '../../data/look/screen'
import { badge } from '../../ui/parts/badge'
import { critter } from '../../ui/parts/critter'
import { gem, icon, pearl } from '../../ui/parts/icons'
import { box } from '../../ui/parts/panel'
import { text, width } from '../../ui/text/text'

export type Rect = [x: number, y: number, w: number, h: number]
export type State = { hot: number; down: number; fill: number; t: number }
export type Mark = 'orb' | 'jaws' | 'prey' | 'fly' | 'tick' | 'gem' | 'crest'

export const LIT = '#ffb35c', DEEP = '#a54d03', BLOOD = '#3a120c'
const ART = { right: ['....#..', '....##.', '#######', '....##.', '....#..'], down: ['..#..', '..#..', '..#..', '#.#.#', '.###.', '..#..'], warn: ['....#....', '...#.#...', '...#.#...', '..#.#.#..', '..#.#.#..', '.#.....#.', '.#..#..#.', '#########'] }

export function art(g: Ctx, name: keyof typeof ART, x: number, y: number, col: string, k = 1) {
  g.fillStyle = col
  ART[name].forEach((r, j) => [...r].forEach((c, i) => c === '#' && g.fillRect(x + i * k, y + j * k, k, k)))
}

export function crest(g: Ctx, x: number, y: number, r: number, col: string) {
  g.fillStyle = col
  for (let i = -r; i <= r; i++) for (const s of [-1, 1]) g.fillRect(x + s * (r - Math.abs(i)), y + i, 1, 1)
}

export function mark(g: Ctx, m: Mark, x: number, cy: number) {
  if (m === 'orb') pearl(g, x + 6, cy)
  else if (m === 'jaws' || m === 'fly') badge(g, m === 'jaws' ? 'Sharp Jaws' : 'Dragonfly', x, cy - 6)
  else if (m === 'prey') {
    const c = critter('butterfly')
    g.drawImage(c, x + (13 - c.width >> 1), cy - (c.height >> 1))
  } else if (m === 'tick') icon(g, 'tick', x + 3, cy - 3, UI.life)
  else if (m === 'gem') gem(g, x + 6, cy, UI.rare, 3)
  else crest(g, x + 6, cy, 5, UI.rare)
}

export function row(g: Ctx, m: Mark, say: string, x: number, cy: number, col: string) {
  mark(g, m, x, cy)
  text(g, say, x + 18, cy + 4, col)
}

export const look = (s: State, i: number) => s.down === i ? 2 : s.hot === i ? 1 : 0

export function button(g: Ctx, [x, y, w, h]: Rect, say: string, go: boolean, st: number, fill = 1) {
  const dy = st === 2 ? 1 : 0, part = Math.floor((w - 2) * fill)
  if (go) {
    g.fillStyle = BLOOD
    g.fillRect(x + 1, y + h, w - 2, 1)
    box(g, x, y + dy, w, h, st ? UI.gold : LIT, fill < 1 ? UI.rare : st === 2 ? DEEP : st ? LIT : UI.rare)
    if (fill < 1) g.fillStyle = DEEP, g.fillRect(x + 1 + part, y + dy + 1, w - 2 - part, h - 2)
  } else box(g, x, y + dy, w, h, st ? UI.border : UI.line, st === 2 ? UI.line : UI.panel)
  text(g, say, x + w / 2, y + dy + (h >> 1) + 4, go ? st === 2 || fill < 1 ? '#fff' : UI.panel : st ? UI.text : UI.dim, 'c')
}

export function pair(g: Ctx, y: number, s: State, go: string, no: string, h = 17): Rect[] {
  const bw = Math.max(64, width(go) + 18, width(no) + 18), r: Rect[] = [[W / 2 - bw - 4, y, bw, h], [W / 2 + 4, y, bw, h]]
  button(g, r[0], go, true, look(s, 0), s.fill)
  button(g, r[1], no, false, look(s, 1))
  return r
}

export function rule(g: Ctx, x: number, y: number, w: number, col = UI.line) {
  g.fillStyle = col
  g.fillRect(x, y, w, 1)
}
