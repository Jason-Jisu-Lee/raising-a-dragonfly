import type { Ctx } from '../../core/screen/canvas'
import { UI } from '../../data/look/palette'
import { H } from '../../data/look/screen'
import { gem, icon } from '../parts/icons'
import { note } from '../parts/note'
import { panel } from '../parts/panel'
import { text, width } from '../text/text'
import { wrap } from '../text/wrap'
import { CATS, type Tree } from '../../data/evolution/tree'
import { done, ink, lv, now, open, price, root, spot, type State } from './kit'
import { named } from './node'

type Line = [say: string, col: string, mark?: 'lock' | 'gem', tail?: string]
const EDGE = 432, PAD = 6, GAP = 4, WRAP = 150
let fit = '', x = 4, y = 44

export function marks(g: Ctx, s: State, tree: Tree, hot: string) {
  const e = now() % 1 < .5 ? 2 : 3
  for (const id of tree.by[hot]?.needs ?? []) {
    const z = spot(id)
    if (!z || lv(s, id)) continue
    const [, x, y, w, h] = z
    g.fillStyle = UI.text
    for (const a of [0, 1]) for (const b of [0, 1]) {
      const cx = x - e + a * (w + 2 * e - 1), cy = y - e + b * (h + 2 * e - 1)
      g.fillRect(a ? cx - 4 : cx, cy, 5, 1)
      g.fillRect(cx, b ? cy - 4 : cy, 1, 5)
    }
  }
}

export function card(g: Ctx, s: State, tree: Tree, hot: string, mx: number, my: number) {
  const n = tree.by[hot], z = spot(hot)
  if (hot === 'ep') return note(g, ['Evolution Points'], mx + 8, my + 14)
  if (!n || !z) return
  const owned = done(s, n), c = price(s, n)
  const lines: Line[] = [[named(s, n), ink(n), undefined, owned ? '(Owned)' : ''], ...n.says.flatMap(l => wrap(l, WRAP)).map((l): Line => [l, UI.text])]
  if (root(n.id) && !lv(s, n.id)) lines.push([`Unlocks ${CATS[n.cat].name} upgrades`, UI.dim], ['Unlocks new Lair upgrades', UI.dim])
  for (const id of n.needs) if (!lv(s, id)) lines.push(['Requires ' + tree.by[id].name, UI.foe, 'lock'])
  if (!owned) lines.push([String(c), s.ep >= c && open(s, n) ? UI.text : UI.dim, 'gem'])
  const w = Math.max(...lines.map(l => width(l[0]) + (l[2] ? 11 : 0) + (l[3] ? width(l[3]) + 5 : 0))) + 2 * PAD, h = lines.length * 11 + 7
  const busy = [z, ...n.needs.map(spot).filter(q => !!q)], cx = z[1] + z[3] / 2, cy = z[2] + z[4] / 2, key = [hot, w, h, ...busy.flat()].join()
  if (key !== fit) {
    let least = Infinity
    ;[fit, x, y] = [key, 4, 44]
    for (let py = 44; py <= H - h - 4; py += 3) for (let px = 4; px <= EDGE - w; px += 3) {
      const far = busy.reduce((t, q, i) => t + (px < q[1] + q[3] + GAP && px + w > q[1] - GAP && py < q[2] + q[4] + GAP && py + h > q[2] - GAP ? i ? 90 : 1e5 : 0), 0) + Math.abs(px + w / 2 - cx) + Math.abs(py + h / 2 - cy) * 2.5
      if (far < least) [x, y, least] = [px, py, far]
    }
  }
  panel(g, x, y, w, h, UI.faint, UI.panel)
  lines.forEach(([say, col, mark, tail], i) => {
    const ty = y + 12 + i * 11, tx = x + PAD + (mark ? 11 : 0)
    if (mark === 'gem') gem(g, x + PAD + 3, ty - 3, s.ep >= c ? UI.gold : UI.dim)
    else if (mark) icon(g, mark, x + PAD, ty - 7, col)
    text(g, say, tx, ty, col)
    if (tail) text(g, tail, tx + width(say) + 5, ty, UI.life)
  })
}
