import type { Ctx } from '../../core/screen/canvas'
import { UI } from '../../data/look/palette'
import { dot } from '../parts/dot'
import { icon, orb } from '../parts/icons'
import { box } from '../parts/panel'
import { text, width } from '../text/text'

export type Look = { art: (g: Ctx, cx: number, cy: number) => void; wide: number; name: string; ink: string; lv: string; price: string; ok: boolean; hot: boolean; mark: '' | 'tick' | 'lock'; dot: boolean; edge: string; mid?: boolean }

export const TALL = 23
export const fits = (k: Look) => 15 + k.wide + Math.max(width(k.name) + 3, 7 + Math.max(0, width(k.price)) + (k.lv ? 12 + 2 * width(k.lv) : 0))

export function row(g: Ctx, k: Look, x: number, y: number, w: number) {
  const nx = x + 10 + k.wide, at = (n: number) => k.mid ? nx + (x + w - 5 - nx - n >> 1) : nx, px = at(7 + width(k.price))
  box(g, x, y, w, TALL, k.edge, UI.panel)
  k.art(g, x + 5 + (k.wide >> 1), y + 11)
  if (k.dot) dot(g, x + w - 5, y + 2)
  text(g, k.name, nx, y + 10, k.ink)
  if (k.lv) text(g, k.lv, x + w - 5, y + 20, UI.dim, 'r')
  if (k.mark) icon(g, k.mark, k.mark === 'tick' ? nx : at(7), y + 13, k.mark === 'tick' ? UI.accent : UI.faint)
  if (k.price) orb(g, px + 2, y + 16, k.ok ? '' : UI.dim), text(g, k.price, px + 7, y + 20, k.hot && k.ok ? UI.gold : k.ok ? UI.text : UI.dim)
}
