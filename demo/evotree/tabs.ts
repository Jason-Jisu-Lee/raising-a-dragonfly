import { blend, type Ctx } from '../../core/screen/canvas'
import { UI } from '../../data/look/palette'
import { badge } from '../../ui/parts/badge'
import { gem, icon } from '../../ui/parts/icons'
import { text, width } from '../../ui/text/text'
import { CATS, type Node, type Tree } from './data'
import { done, flash, ink, live, lv, open, price, rim, sway, wire, zone, type State } from './kit'
import { crest, named } from './node'

const CX = 58, CY = [92, 186, 280], PX = 112, PW = 316, TOP = 52, RH = 17, PITCH = 19, LIST = TOP + 52, MIX = LIST + 8 * PITCH + 8, RIGHT = PX + PW - 14, TRUNK = PX + 12
const ARMS = [['01', '0', '02'], ['10', '1', '12'], ['21', '2', '20']]

function cost(g: Ctx, s: State, n: Node, y: number) {
  if (done(s, n)) return icon(g, 'tick', RIGHT - 7, y - 6, UI.life)
  if (!open(s, n)) return icon(g, 'lock', RIGHT - 7, y - 7, UI.faint)
  const p = String(price(s, n)), ok = s.ep >= price(s, n)
  text(g, p, RIGHT, y, ok ? UI.text : UI.dim, 'r')
  gem(g, RIGHT - width(p) - 5, y - 3, ok ? UI.gold : UI.dim)
}

function slab(g: Ctx, s: State, n: Node, x: number, y: number, h: number, hot: string) {
  const dx = sway(s, n.id), w = PX + PW - 6 - x
  zone(n.id, x, y, w, h)
  rim(g, x + dx, y, w, h, flash(s, n.id) ? UI.text : hot === n.id ? UI.gold : UI.line, lv(s, n.id) ? blend(ink(n), UI.night, .88) : UI.night)
  return x + dx
}

export function tabs(g: Ctx, s: State, tree: Tree, hot: string) {
  const c = s.tab, r = tree.by['r' + c], col = CATS[c].ink
  CY.forEach((y, k) => {
    if (k === c) wire(g, [[CX, y], [PX, y]], lv(s, r.id) ? col : UI.faint), g.fillStyle = UI.gold, g.fillRect(17, y - 18, 2, 36)
    crest(g, s, tree, k, CX, y, hot, undefined, 'tab:' + k)
  })
  rim(g, PX, TOP, PW, 288, UI.line, UI.panel)
  const rx = slab(g, s, r, PX + 6, TOP + 6, 40, hot)
  text(g, named(s, r), rx + 8, TOP + 19, hot === r.id ? UI.gold : col)
  r.says.forEach((l, i) => text(g, l, rx + 8, TOP + 30 + i * 11, UI.dim))
  cost(g, s, r, TOP + 30)
  const rows = ARMS[c].flatMap(arm => [0, 1, 2].map(i => tree.by[`${arm}.${i}`]).filter(Boolean).map((n, d) => ({ n, d }))).map((o, i) => ({ ...o, x: PX + 20 + o.d * 12, y: LIST + i * PITCH }))
  wire(g, [[TRUNK, TOP + 46], [TRUNK, rows.filter(o => !o.d).pop()!.y + 8]], lv(s, r.id) ? col : UI.line, 1)
  for (const { n, d, x, y } of rows) wire(g, d ? [[x - 7, y - 2], [x - 7, y + 8], [x, y + 8]] : [[TRUNK, y + 8], [x, y + 8]], live(s, tree, n.needs[0], n.id), 1)
  for (const { n, x, y } of rows) {
    const at = slab(g, s, n, x, y, RH, hot), shut = !lv(s, n.id) && !open(s, n)
    g.globalAlpha = shut ? .35 : 1
    badge(g, n.art, at + 2, y + 2)
    g.globalAlpha = 1
    text(g, n.name, at + 20, y + 12, hot === n.id ? UI.gold : shut ? UI.dim : UI.text)
    cost(g, s, n, y + 12)
  }
  g.fillStyle = UI.line
  g.fillRect(PX + 6, MIX - 5, PW - 12, 1)
  tree.nodes.filter(n => n.cats.length > 1 && n.cats.includes(c)).forEach((n, k) => {
    const y = MIX + k * 25, at = slab(g, s, n, PX + 6, y, 23, hot), shut = !lv(s, n.id) && !open(s, n)
    let tx = at + 24
    g.globalAlpha = shut ? .35 : 1
    badge(g, n.art, at + 5, y + 5)
    g.globalAlpha = 1
    text(g, n.name, tx, y + 10, hot === n.id ? UI.gold : shut ? UI.dim : UI.text)
    n.needs.forEach((id, j) => {
      const m = tree.by[id]
      if (j) text(g, '+', tx, y + 20, UI.dim), tx += width('+') + 4
      text(g, m.name, tx, y + 20, lv(s, id) ? ink(m) : blend(ink(m), UI.night, .5))
      tx += width(m.name) + 4
    })
    cost(g, s, n, y + 15)
  })
}
