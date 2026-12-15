import type { Ctx } from '../../core/screen/canvas'
import { UI } from '../../data/look/palette'
import type { Tree } from '../../data/evolution/tree'
import { ink, live, lv, wire, type State } from './kit'
import { cell, crest } from './node'

const X = [88, 224, 360], SIDES = [['02', '01'], ['10', '12'], ['21', '20']], LY = 62, CY = 106, BUS = 156, ROWS = [186, 236, 286], COL = 42

export function lanes(g: Ctx, s: State, tree: Tree, hot: string) {
  const cols = X.flatMap((cx, c) => [SIDES[c][0], String(c), SIDES[c][1]].map((arm, k) => ({ c, x: cx + (k - 1) * COL, ids: [0, 1, 2].map(i => `${arm}.${i}`).filter(id => tree.by[id]) })))
  X.forEach((cx, c) => wire(g, [[cx, CY], [cx, BUS]], lv(s, 'r' + c) ? ink(tree.by['r' + c]) : UI.line))
  for (const { c, x, ids } of cols) {
    wire(g, [[X[c], BUS], [x, BUS], [x, ROWS[0]]], live(s, tree, 'r' + c, ids[0]))
    ids.slice(1).forEach((id, i) => wire(g, [[x, ROWS[i]], [x, ROWS[i + 1]]], live(s, tree, ids[i], id)))
  }
  X.forEach((cx, c) => crest(g, s, tree, c, cx, CY, hot, LY))
  for (const { x, ids } of cols) ids.forEach((id, i) => cell(g, s, tree.by[id], x, ROWS[i], hot))
}
