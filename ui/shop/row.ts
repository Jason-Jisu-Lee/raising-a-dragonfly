import type { Ctx } from '../../core/screen/canvas'
import { UI } from '../../data/look/palette'
import { dot } from '../parts/dot'
import { pulse } from '../parts/pulse'
import { icon, orb } from '../parts/icons'
import { box } from '../parts/panel'
import { text, width } from '../text/text'
import { wrap } from '../text/wrap'

export type Look = { glow?: number; art?: (g: Ctx, cx: number, cy: number) => void; wide: number; name: string; ink: string; lv: number; of: number; price: string; ok: boolean; hot: boolean; mark: '' | 'tick' | 'lock'; dot: boolean; edge: string; mid?: boolean }

export const TALL = 28, WIDE = 136, PAD = 5
const BW = 36, PIPS = 70, bare = (k: Look) => !k.price && !k.mark, lead = (k: Look) => PAD + (k.art ? k.wide + PAD : 0)

export const fits = (k: Look) => bare(k) ? lead(k) + width(k.name) + PAD : WIDE

export function row(g: Ctx, k: Look, x: number, y: number, w: number) {
  const slim = bare(k), nx = x + lead(k), bx = x + w - 3 - BW, cx = bx + BW / 2, lines = wrap(k.name, (slim ? x + w - PAD : bx - 4) - nx), right = Math.round(cx + (width(k.price) + 7) / 2)
  const up = lines.length < 2 ? 0 : k.of ? 7 : 5, pw = Math.min(4, (PIPS + 1) / k.of - 1 | 0)
  box(g, x, y, w, TALL, k.edge, UI.panel)
  if (k.mid) return text(g, k.name, x + w / 2, y + 17, k.ink, 'c')
  k.art?.(g, x + PAD + (k.wide >> 1), y + TALL / 2)
  lines.forEach((l, i) => text(g, l, nx, y + 17 - up + i * 9, k.ink))
  for (let i = 0; i < k.of; i++) g.fillStyle = i < k.lv ? UI.accent : UI.line, g.fillRect(nx + i * (pw + 1), y + 22, pw, 3)
  if (slim) return
  box(g, bx, y + 3, BW, TALL - 6, UI.line, UI.night)
  if (k.mark) icon(g, k.mark, Math.round(cx) - 4, y + (k.mark === 'tick' ? 11 : 10), k.mark === 'tick' ? UI.accent : UI.faint)
  else orb(g, right - width(k.price) - 5, y + 13, k.ok ? '' : UI.dim), text(g, k.price, right, y + 17, k.ok ? k.hot ? UI.gold : UI.text : UI.dim, 'r')
  if (k.dot) dot(g, bx + BW - 3, y + 2)
  if (k.glow !== undefined) pulse(g, k.glow, x, y, w, TALL)
}
