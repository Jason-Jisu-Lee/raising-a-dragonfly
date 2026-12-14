import type { Ctx } from '../../core/screen/canvas'
import { UI } from '../../data/look/palette'
import { dot } from '../parts/dot'
import { icon, orb } from '../parts/icons'
import { box } from '../parts/panel'
import { text, width } from '../text/text'
import { wrap } from '../text/wrap'

export type Look = { art?: (g: Ctx, cx: number, cy: number) => void; name: string; ink: string; lv: string; price: string; ok: boolean; hot: boolean; mark: '' | 'tick' | 'lock'; dot: boolean }

export const TALL = 44, WIDE = 146, AX = 20
const PAD = 7, BW = 39, BUY = '#3d2f16', LIT = '#5e4a22'

export function row(g: Ctx, k: Look, x: number, y: number) {
  const nx = x + PAD + (k.art ? 32 : 0), bx = x + WIDE - 3 - BW, cx = bx + BW / 2, lines = wrap(k.name, bx - 5 - nx), base = y + (k.lv ? 20 : 26), right = Math.round(cx + (width(k.price) + 7) / 2)
  box(g, x, y, WIDE, TALL, k.hot ? UI.gold : UI.line, UI.panel)
  k.art?.(g, x + AX, y + TALL / 2)
  lines.forEach((l, i) => text(g, l, nx, y + 26 + (i * 2 + 1 - lines.length) * 5, k.ink))
  box(g, bx, y + 3, BW, TALL - 6, k.ok ? UI.gold : UI.line, k.ok ? k.hot ? LIT : BUY : UI.night)
  if (k.mark) icon(g, k.mark, Math.round(cx) - 4, y + (k.mark === 'tick' ? 20 : 19), k.mark === 'tick' ? UI.accent : UI.faint)
  else if (k.price) orb(g, right - width(k.price) - 5, base - 4, k.ok ? '' : UI.dim), text(g, k.price, right, base, k.ok ? k.hot ? UI.gold : UI.text : UI.dim, 'r')
  if (k.lv) text(g, k.lv, cx, y + 32, UI.dim, 'c')
  if (k.dot) dot(g, bx + BW - 3, y + 2)
}
