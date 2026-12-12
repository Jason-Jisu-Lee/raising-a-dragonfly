import type { Ctx } from '../../core/screen/canvas'
import { UI } from '../../data/look/palette'
import { dot } from '../../ui/parts/dot'
import { icon, orb } from '../../ui/parts/icons'
import { box } from '../../ui/parts/panel'
import { text, width } from '../../ui/text/text'
import { tiny, tinyWidth } from '../../ui/text/tiny'
import { jig } from './kit'
import type { Look } from './look'

export const TALL = 23, FLAT = 15

export function tall(g: Ctx, k: Look, x0: number, y: number, w: number, hot: boolean) {
  const x = x0 + jig(k.id), nx = x + 10 + k.wide
  g.fillStyle = k.edge
  g.fillRect(x, y, w, TALL)
  g.fillStyle = UI.night
  g.fillRect(x + 1, y + 1, w - 2, TALL - 2)
  k.art(g, x + 5 + (k.wide >> 1), y + 11)
  if (k.dot) dot(g, x + 16, y + 3)
  text(g, k.name, nx, y + 10, k.ink)
  if (k.lv) text(g, k.lv, x + w - 5, y + 20, UI.dim, 'r')
  if (k.mark) icon(g, k.mark, nx, y + 13, k.mark === 'tick' ? UI.accent : UI.faint)
  if (k.price) orb(g, nx + 2, y + 16, k.ok ? '' : UI.dim), text(g, k.price, nx + 7, y + 20, hot && k.ok ? UI.gold : k.ok ? UI.text : UI.dim)
}

export function flat(g: Ctx, k: Look, x0: number, y: number, w: number, hot: boolean) {
  const x = x0 + jig(k.id), r = x + w - 4, lv = k.lv.split('/')[0]
  if (hot) g.fillStyle = UI.line, g.fillRect(x, y, w, FLAT)
  k.art(g, x + 3 + (k.wide >> 1), y + 7)
  if (k.dot) dot(g, x + 14, y)
  if (lv) tiny(g, lv, x + 17 - tinyWidth(lv), y + 10, UI.text)
  text(g, k.name, x + 8 + k.wide, y + 11, k.ink)
  if (k.mark) icon(g, k.mark, r - 7, y + 4, k.mark === 'tick' ? UI.accent : UI.faint)
  if (k.price) text(g, k.price, r, y + 11, hot && k.ok ? UI.gold : k.ok ? UI.text : UI.dim, 'r'), orb(g, r - width(k.price) - 5, y + 7, k.ok ? '' : UI.dim)
}

export function locks(g: Ctx, n: number, x: number, y: number) {
  for (let i = 0; i < n; i++) box(g, x + i * 19, y, 17, 17, UI.line, UI.panel), icon(g, 'lock', x + i * 19 + 5, y + 5, UI.faint)
}
