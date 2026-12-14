import { shake } from '../../core/math/shake'
import { blend, type Ctx } from '../../core/screen/canvas'
import { UI } from '../../data/look/palette'
import { CATS, EP, rootCost, type Node, type Tree } from './data'

export type State = { ep: number; lv: Record<string, number>; jig: string; at: number; got: string; when: number; tab: number }
type Zone = [id: string, x: number, y: number, w: number, h: number, round: boolean]

let zones: Zone[] = [], last: Zone[] = []
export const fresh = (ep = EP): State => ({ ep, lv: {}, jig: '', at: -9, got: '', when: -9, tab: 1 })
export const now = () => performance.now() / 1000
export const zone = (id: string, x: number, y: number, w: number, h: number, round = false) => void zones.push([id, x, y, w, h, round])
export const hit = (x: number, y: number) => last.filter(([, a, b, w, h, round]) => round ? Math.abs(x - a - w / 2) + Math.abs(y - b - h / 2) <= w / 2 : x >= a && x < a + w && y >= b && y < b + h).pop()?.[0] ?? ''
export const spot = (id: string) => last.find(z => z[0] === id)
export const flip = () => void ([last, zones] = [zones, []])

export const lv = (s: State, id: string) => s.lv[id] ?? 0
export const root = (id: string) => id[0] === 'r'
export const price = (s: State, n: Node) => root(n.id) ? rootCost(lv(s, n.id)) : n.cost
export const open = (s: State, n: Node) => n.needs.every(id => lv(s, id))
export const done = (s: State, n: Node) => !root(n.id) && lv(s, n.id) > 0
export const can = (s: State, n: Node) => open(s, n) && !done(s, n) && s.ep >= price(s, n)
export const sway = (s: State, id: string) => s.jig === id ? shake(now() - s.at, .24) : 0
export const flash = (s: State, id: string) => s.got === id && now() - s.when < .18
export const ink = (n: Node, k = 0) => CATS[n.cats[k]].ink

export function press(s: State, tree: Tree, id: string) {
  const n = tree.by[id]
  if (id.startsWith('tab:')) s.tab = +id[4]
  else if (n && can(s, n)) s.ep -= price(s, n), s.lv[id] = lv(s, id) + 1, s.got = id, s.when = now()
  else if (n && !done(s, n) || id === 'go') Object.assign(s, { jig: id, at: now() })
}

export function tone(s: State, n: Node, hot: boolean) {
  const has = lv(s, n.id) > 0, ok = open(s, n)
  return { has, shut: !has && !ok, edge: flash(s, n.id) ? UI.text : hot ? UI.gold : has ? ink(n) : !ok ? UI.line : s.ep >= price(s, n) ? UI.border : UI.dim, fill: has ? blend(ink(n), UI.night, .8) : UI.panel }
}

export function rim(g: Ctx, x: number, y: number, w: number, h: number, edge: string, fill: string = UI.night) {
  g.fillStyle = edge
  g.fillRect(x, y, w, h)
  g.fillStyle = fill
  g.fillRect(x + 1, y + 1, w - 2, h - 2)
}

export function wire(g: Ctx, pts: number[][], col: string, k = 2) {
  g.fillStyle = col
  pts.slice(1).forEach(([u, v], i) => {
    const [x, y] = pts[i], n = Math.max(Math.abs(u - x), Math.abs(v - y)) || 1
    if (x === u || y === v) return g.fillRect(Math.min(x, u) - (k >> 1), Math.min(y, v) - (k >> 1), Math.abs(u - x) + k, Math.abs(v - y) + k)
    for (let j = 0; j <= n; j++) g.fillRect(Math.round(x + (u - x) * j / n) - (k >> 1), Math.round(y + (v - y) * j / n) - (k >> 1), k, k)
  })
}

export const live = (s: State, tree: Tree, a: string, b: string) => lv(s, a) ? lv(s, b) ? ink(tree.by[a]) : blend(ink(tree.by[a]), UI.night, .45) : UI.line
