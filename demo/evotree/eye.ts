import { blend, type Ctx } from '../../core/screen/canvas'
import { UI } from '../../data/look/palette'
import { badge } from '../../ui/parts/badge'
import { text } from '../../ui/text/text'
import { CATS, type Node, type Tree } from './data'
import { flash, lv, root, sway, tone, zone, type State } from './kit'
import { named } from './node'

const OX = 224, OY = 200, A = 16, B = 14, DIM = '#18211f'
const at = ([q, r]: number[]) => [OX + 26 * q, OY + 30 * r + 15 * q]
const CELLS: Record<string, number[]> = {
  r0: [-4, 4], r1: [0, -4], r2: [4, 0], '0.0': [-3, 3], '0.1': [-2, 2], '1.0': [0, -3], '1.1': [0, -2], '2.0': [3, 0], '2.1': [2, 0],
  '12.0': [1, -4], '12.1': [2, -4], '12.2': [3, -4], p12: [4, -4], '21.2': [4, -3], '21.1': [4, -2], '21.0': [4, -1],
  '20.0': [3, 1], '20.1': [2, 2], '20.2': [1, 3], p02: [0, 4], '02.2': [-1, 4], '02.1': [-2, 4], '02.0': [-3, 4],
  '01.0': [-4, 3], '01.1': [-4, 2], '01.2': [-4, 1], p01: [-4, 0], '10.2': [-3, -1], '10.1': [-2, -2], '10.0': [-1, -3],
}
const PETALS: [number, number, number[]][] = [[0, -1, [1]], [1, 0, [2]], [-1, 1, [0]], [1, -1, [1, 2]], [-1, 0, [0, 1]], [0, 1, [0, 2]]]
const used = new Set(Object.values(CELLS).map(String)), EMPTY: number[][] = []
for (let q = -3; q <= 3; q++) for (let r = -3; r <= 3; r++) if (Math.max(Math.abs(q), Math.abs(r), Math.abs(q + r)) > 1 && Math.abs(q + r) <= 3 && !used.has(String([q, r]))) EMPTY.push([q, r])

function hex(g: Ctx, cx: number, cy: number, a: number, b: number, cols: string[]) {
  cols.forEach((col, i) => {
    g.fillStyle = col
    for (let j = -b; j <= b; j++) {
      const w = Math.round(a - Math.abs(j) * a / 2 / b), n = 2 * w + 1, x0 = Math.round(i * n / cols.length)
      g.fillRect(cx - w + x0, cy + j, Math.round((i + 1) * n / cols.length) - x0, 1)
    }
  })
}

const inks = (cats: number[], shut: boolean) => cats.map(c => shut ? blend(CATS[c].ink, UI.night, .6) : CATS[c].ink)

function facet(g: Ctx, s: State, n: Node, hot: string) {
  const k = tone(s, n, hot === n.id), [cx, y] = at(CELLS[n.id]), x = cx + sway(s, n.id), thick = +root(n.id)
  zone(n.id, cx - A + 5, y - B, 2 * A - 9, 2 * B + 1)
  hex(g, x, y, A, B, n.cats.length > 1 && hot !== n.id && !flash(s, n.id) ? inks(n.cats, k.shut) : [k.edge])
  hex(g, x, y, A - 2 - thick, B - 2 - thick, [k.fill])
  g.globalAlpha = k.shut ? .35 : 1
  badge(g, root(n.id) ? CATS[n.cats[0]].art : n.art, x - 6, y - 6)
  g.globalAlpha = 1
}

function rosette(g: Ctx, s: State, n: Node, hot: string) {
  const k = tone(s, n, hot === n.id), x = OX + sway(s, n.id), fill = k.has ? blend(UI.gold, UI.night, .75) : UI.panel
  zone(n.id, OX - 36, OY - 44, 73, 89)
  for (const [q, r, cats] of PETALS) {
    const [px, py] = at([q, r])
    hex(g, px + x - OX, py, A, B, hot === n.id || flash(s, n.id) ? [k.edge] : inks(cats, k.shut))
    hex(g, px + x - OX, py, A - 2, B - 2, [fill])
  }
  hex(g, x, OY, A, B, [k.shut ? UI.line : k.has || hot === n.id ? k.edge === UI.text ? UI.text : UI.gold : k.edge])
  hex(g, x, OY, A - 2, B - 2, [fill])
  g.globalAlpha = k.shut ? .35 : 1
  badge(g, n.art, x - 6, OY - 6)
  g.globalAlpha = 1
}

export function eye(g: Ctx, s: State, tree: Tree, hot: string) {
  for (const c of EMPTY) hex(g, at(c)[0], at(c)[1], A, B, [DIM]), hex(g, at(c)[0], at(c)[1], A - 1, B - 1, [UI.night])
  rosette(g, s, tree.by.tri, hot)
  for (const n of tree.nodes) if (CELLS[n.id]) facet(g, s, n, hot)
  ;[[98, 258, 'r'], [224, 60, 'c'], [350, 258, undefined]].forEach(([x, y, align], c) => {
    const n = tree.by['r' + c], col = hot === n.id ? UI.gold : lv(s, n.id) ? CATS[c].ink : UI.dim
    text(g, align === 'c' ? named(s, n) : n.name, x as number, y as number, col, align as 'c' | 'r' | undefined)
    if (lv(s, n.id) && align !== 'c') text(g, `(${lv(s, n.id)})`, x as number, y as number + 11, col, align as 'r' | undefined)
  })
}
