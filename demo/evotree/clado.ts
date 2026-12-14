import type { Ctx } from '../../core/screen/canvas'
import { UI } from '../../data/look/palette'
import type { Tree } from './data'
import { ink, live, lv, wire, type State } from './kit'
import { cell, crest, fuse } from './node'

const YC = [100, 196, 292], CX = 58, COLS = [160, 198, 236], SUB = 30, TRUNK = 132, ARMS = [['02', '01'], ['10', '12'], ['21', '20']], END = COLS[2] + 9
const FUSED: [id: string, x: number, y: number][] = [['p01', 280, 148], ['p12', 280, 244], ['p02', 396, 196], ['tri', 338, 196]]
const FEEDS: [from: string, to: string, ...number[][]][] = [
  ['01.2', 'p01', [END, 130], [280, 130], [280, 136]],
  ['10.2', 'p01', [END, 166], [280, 166], [280, 160]],
  ['12.2', 'p12', [END, 226], [280, 226], [280, 232]],
  ['21.2', 'p12', [END, 262], [280, 262], [280, 256]],
  ['02.2', 'p02', [END, 70], [396, 70], [396, 184]],
  ['20.2', 'p02', [END, 322], [396, 322], [396, 208]],
  ['0.1', 'tri', [COLS[1] + 9, 100], [338, 100], [338, 182]],
  ['1.1', 'tri', [COLS[1] + 9, 196], [324, 196]],
  ['2.1', 'tri', [COLS[1] + 9, 292], [338, 292], [338, 210]],
]

export function clado(g: Ctx, s: State, tree: Tree, hot: string) {
  const rows = YC.flatMap((yc, c) => [ARMS[c][0], String(c), ARMS[c][1]].map((arm, k) => ({ c, y: yc + (k - 1) * SUB, ids: [0, 1, 2].map(i => `${arm}.${i}`).filter(id => tree.by[id]) })))
  YC.forEach((yc, c) => wire(g, [[CX, yc], [TRUNK, yc]], lv(s, 'r' + c) ? ink(tree.by['r' + c]) : UI.line))
  for (const lit of [false, true]) {
    for (const { c, y, ids } of rows) if (!!lv(s, ids[0]) === lit) wire(g, [[TRUNK, YC[c]], [TRUNK, y], [COLS[0], y]], live(s, tree, 'r' + c, ids[0]))
    for (const [from, to, ...way] of FEEDS) if (!!lv(s, to) === lit) wire(g, way, live(s, tree, from, to))
  }
  for (const { y, ids } of rows) ids.slice(1).forEach((id, i) => wire(g, [[COLS[i], y], [COLS[i + 1], y]], live(s, tree, ids[i], id)))
  YC.forEach((yc, c) => crest(g, s, tree, c, CX, yc, hot, [23, yc - 39]))
  for (const { y, ids } of rows) ids.forEach((id, i) => cell(g, s, tree.by[id], COLS[i], y, hot))
  for (const [id, x, y] of FUSED) fuse(g, s, tree.by[id], x, y, hot, true)
}
