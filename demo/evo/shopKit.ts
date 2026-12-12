import { short } from '../../core/math/num'
import { shake } from '../../core/math/shake'
import type { Ctx } from '../../core/screen/canvas'
import { UI } from '../../data/look/palette'
import { H, W } from '../../data/look/screen'
import { badge } from '../../ui/parts/badge'
import { gem, icon } from '../../ui/parts/icons'
import { note } from '../../ui/parts/note'
import { text, width } from '../../ui/text/text'
import { place } from '../../world/place/place'
import { ALL, EP, GEN, LATER, MAIN, MAX, PILLARS, type Up } from './shopData'

export type State = { open: number[]; page: number; ep: number; lv: Record<string, number>; jig: string; at: number }
type Zone = [id: string, x: number, y: number, w: number, h: number]

let zones: Zone[] = [], last: Zone[] = []
export const fresh = (k: number): State => ({ open: k ? [0] : [], page: k === 1 ? 0 : -1, ep: EP, lv: {}, jig: '', at: -9 })
export const now = () => performance.now() / 1000
export const items = (p: number) => p < 0 ? GEN : PILLARS[p].items
export const shut = (s: State, p: number) => p >= 0 && !s.open.includes(p)
export const zone = (id: string, x: number, y: number, w: number, h: number) => void zones.push([id, x, y, w, h])
export const hit = (x: number, y: number) => last.filter(([, a, b, w, h]) => x >= a && x < a + w && y >= b && y < b + h).pop()?.[0] ?? ''
export const flip = () => void ([last, zones] = [zones, []])
export const act = (s: State, p: number) => s.open.includes(p) || p < 0 ? `page:${p}` : s.open.length ? `later:${p}` : `pick:${p}`
export const cost = (s: State, [name, , , c]: Up) => (s.lv[name] ?? 0) < MAX && s.ep >= c
export const jolt = (s: State, id: string) => s.jig === id ? shake(now() - s.at, .24) : 0

export function press(s: State, id: string) {
  const [k, v] = id.split(':'), up = ALL.find(u => u[0] === v)
  if (k === 'pick') Object.assign(s, { open: [+v], page: +v })
  else if (k === 'page') s.page = +v
  else if (k === 'buy' && up && cost(s, up)) s.ep -= up[3], s.lv[v] = (s.lv[v] ?? 0) + 1
  else if (k) Object.assign(s, { jig: id, at: now() })
}

export function rim(g: Ctx, x: number, y: number, w: number, h: number, edge: string, fill: string = UI.night) {
  g.fillStyle = edge
  g.fillRect(x, y, w, h)
  g.fillStyle = fill
  g.fillRect(x + 1, y + 1, w - 2, h - 2)
}

export function back(g: Ctx, s: State, hot: string) {
  const n = short(s.ep), r = W - 24
  g.drawImage(place().art, 0, 0)
  g.globalAlpha = .84
  g.fillStyle = UI.night
  g.fillRect(0, 0, W, H)
  g.globalAlpha = 1
  text(g, 'Evolution', 24, 36, UI.rare, undefined, undefined, 2)
  text(g, n, r, 36, UI.rare, 'r', undefined, 2)
  gem(g, r - width(n) * 2 - 7, 29, UI.rare, 3)
  zone('ep', r - width(n) * 2 - 11, 20, width(n) * 2 + 11, 18)
  const go = hot === 'go' || s.jig === 'go' && now() - s.at < .15
  rim(g, r - 96, H - 44, 96, 20, go ? UI.gold : UI.line)
  text(g, 'Continue', r - 48, H - 30, go ? UI.gold : UI.text, 'c')
  zone('go', r - 96, H - 44, 96, 20)
}

export function tips(g: Ctx, hot: string, mx: number, my: number) {
  const k = hot.split(':')[0], say = k === 'ep' ? 'Evolution Points' : k === 'later' ? LATER : ''
  if (say) note(g, [say], Math.min(mx + 8, W - width(say) - 14), my + 14)
}

export function row(g: Ctx, s: State, up: Up, x: number, y: number, w: number, hot: string, lock: boolean) {
  const [name, says, art, c] = up, n = s.lv[name] ?? 0, id = (lock ? 'nope:' : 'buy:') + name, lit = hot === id && !lock && cost(s, up), dx = jolt(s, id)
  zone(id, x, y, w, 30)
  rim(g, x, y, w, 30, lit ? UI.gold : UI.line)
  g.globalAlpha = lock ? .4 : 1
  badge(g, art, x + 6, y + 9)
  g.globalAlpha = 1
  text(g, name, x + 25, y + 13, lock || n >= MAX ? UI.dim : lit ? UI.gold : UI.text)
  if (n) text(g, `${n}/${MAX}`, x + 30 + width(name), y + 13, UI.dim)
  text(g, says, x + 25, y + 24, lock ? UI.faint : UI.dim)
  if (lock) icon(g, 'lock', x + w - 14 + dx, y + 6, dx ? UI.text : UI.faint)
  else if (n < MAX) price(g, c, x + w - 7, y + 13, s.ep >= c)
}

export function price(g: Ctx, v: number, r: number, y: number, ok: boolean) {
  const p = short(v)
  text(g, p, r, y, ok ? UI.text : UI.dim, 'r')
  gem(g, r - width(p) - 5, y - 4, ok ? UI.rare : UI.dim)
}

export function card(g: Ctx, s: State, p: number, x: number, y: number, w: number, hot: string) {
  const id = act(s, p), lock = shut(s, p), lit = hot === id && !id.startsWith('later'), it = PILLARS[p], dx = jolt(s, id)
  zone(id, x, y, w, 34)
  rim(g, x, y, w, 34, lit ? UI.gold : s.page === p && !lock ? UI.rare : UI.line)
  g.globalAlpha = lock ? .4 : 1
  badge(g, it?.art ?? 'Dragonfly', x + 6, y + (it ? 4 : 11))
  g.globalAlpha = 1
  text(g, it?.name ?? MAIN, x + 25, y + (it ? 14 : 21), lit ? UI.gold : !it ? UI.text : !lock ? UI.rare : s.open.length ? UI.dim : UI.text)
  if (it) text(g, it.change, x + 6, y + 28, lock && s.open.length ? UI.faint : UI.dim)
  if (lock) icon(g, 'lock', x + w - 13 + dx, y + 6, dx ? UI.text : UI.faint)
}
