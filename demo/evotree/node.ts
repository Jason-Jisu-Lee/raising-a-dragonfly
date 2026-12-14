import { blend, type Ctx } from '../../core/screen/canvas'
import { UI } from '../../data/look/palette'
import { badge } from '../../ui/parts/badge'
import { text } from '../../ui/text/text'
import { CATS, type Node, type Tree } from './data'
import { icon, ICONS } from './icons'
import { flash, lv, rim, sway, tone, zone, type State } from './kit'

export const R = 35, HALF = 9

export function cell(g: Ctx, s: State, n: Node, cx: number, cy: number, hot: string) {
  const k = tone(s, n, hot === n.id), x = cx - HALF + sway(s, n.id), y = cy - HALF
  zone(n.id, cx - HALF - 1, cy - HALF - 1, 2 * HALF + 3, 2 * HALF + 3)
  rim(g, x, y, 2 * HALF + 1, 2 * HALF + 1, k.edge, k.fill)
  g.globalAlpha = k.shut ? .35 : 1
  badge(g, n.art, x + 3, y + 3)
  g.globalAlpha = 1
}

export function fuse(g: Ctx, s: State, n: Node, cx: number, cy: number, hot: string, tall = false) {
  const k = tone(s, n, hot === n.id), r = n.cats.length > 2 ? 14 : 12, x = cx - r + sway(s, n.id), y = cy - r, w = 2 * r + 1, m = n.cats.length
  zone(n.id, cx - r, cy - r, w, w)
  if (hot === n.id || flash(s, n.id)) rim(g, x - 1, y - 1, w + 2, w + 2, k.edge)
  n.cats.forEach((c, i) => {
    const a = Math.round(i * w / m), b = Math.round((i + 1) * w / m)
    g.fillStyle = k.shut ? blend(CATS[c].ink, UI.night, .55) : CATS[c].ink
    if (tall) g.fillRect(x, y + a, w, b - a)
    else g.fillRect(x + a, y, b - a, w)
  })
  g.fillStyle = k.has ? blend(UI.gold, UI.night, .75) : UI.panel
  g.fillRect(x + 2, y + 2, w - 4, w - 4)
  g.globalAlpha = k.shut ? .35 : 1
  badge(g, n.art, x + r - 6, y + r - 6)
  g.globalAlpha = 1
}

function diamond(g: Ctx, cx: number, cy: number, r: number, col: string) {
  g.fillStyle = col
  for (let j = 0; j < r; j++) g.fillRect(cx - r + j, cy + j, 2 * (r - j), 1), g.fillRect(cx - r + j, cy - 1 - j, 2 * (r - j), 1)
}

export const named = (s: State, n: Node) => n.name + (n.id[0] === 'r' && lv(s, n.id) ? ` (${lv(s, n.id)})` : '')

export function crest(g: Ctx, s: State, tree: Tree, c: number, cx: number, cy: number, hot: string, label?: [x: number, y: number, align?: 'c' | 'r'], id = 'r' + c) {
  const n = tree.by['r' + c], on = hot === id, has = lv(s, n.id) > 0, edge = flash(s, n.id) ? UI.text : on ? UI.gold : has ? CATS[c].ink : UI.faint, x = cx + sway(s, id)
  zone(id, cx - R, cy - R, 2 * R, 2 * R, true)
  ;[edge, UI.night, has || on ? edge : UI.line, UI.panel].forEach((col, i) => diamond(g, x, cy, R - [0, 2, 4, 5][i], col))
  g.globalAlpha = has || on ? 1 : .45
  icon(g, ICONS[c], x, cy)
  g.globalAlpha = 1
  if (label) text(g, named(s, n), label[0], label[1], on ? UI.gold : has ? CATS[c].ink : UI.dim, label[2], UI.panel)
}
