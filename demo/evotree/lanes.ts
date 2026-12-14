import { blend, type Ctx } from '../../core/screen/canvas'
import { UI } from '../../data/look/palette'
import { text } from '../../ui/text/text'
import type { Tree } from './data'
import { ink, live, lv, open, rim, wire, type State } from './kit'
import { cell, crest, fuse } from './node'

const X = [88, 224, 360], SIDES = [['02', '01'], ['10', '12'], ['21', '20']], CY = 102, BUS = 146, ROWS = [164, 196, 228], COL = 42, BAND = 248, FY = 281
const SLOTS: [string, number][] = [['p01', 74], ['p02', 174], ['p12', 274], ['tri', 374]]

export function lanes(g: Ctx, s: State, tree: Tree, hot: string) {
  const cols = X.flatMap((cx, c) => [SIDES[c][0], String(c), SIDES[c][1]].map((arm, k) => ({ c, x: cx + (k - 1) * COL, ids: [0, 1, 2].map(i => `${arm}.${i}`).filter(id => tree.by[id]) })))
  X.forEach((cx, c) => wire(g, [[cx, CY], [cx, BUS]], lv(s, 'r' + c) ? ink(tree.by['r' + c]) : UI.line))
  for (const { c, x, ids } of cols) {
    wire(g, [[X[c], BUS], [x, BUS], [x, ROWS[0]]], live(s, tree, 'r' + c, ids[0]))
    ids.slice(1).forEach((id, i) => wire(g, [[x, ROWS[i]], [x, ROWS[i + 1]]], live(s, tree, ids[i], id)))
  }
  X.forEach((cx, c) => crest(g, s, tree, c, cx, CY, hot, [cx, 60, 'c']))
  for (const { x, ids } of cols) ids.forEach((id, i) => cell(g, s, tree.by[id], x, ROWS[i], hot))
  g.fillStyle = UI.line
  g.fillRect(24, BAND, 400, 1)
  for (const [id, x] of SLOTS) {
    const n = tree.by[id], m = n.needs.length
    n.needs.forEach((need, i) => {
      const col = ink(tree.by[need]), px = x - 3 + Math.round((i - (m - 1) / 2) * 12)
      rim(g, px, FY - 25, 7, 7, lv(s, need) ? col : blend(col, UI.night, .4), lv(s, need) ? col : UI.panel)
    })
    fuse(g, s, n, x, FY, hot)
    text(g, n.name, x, FY + 27, hot === id ? UI.gold : lv(s, id) ? UI.text : open(s, n) ? UI.border : UI.dim, 'c')
  }
}
