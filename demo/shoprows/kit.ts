import { short } from '../../core/math/num'
import type { Ctx } from '../../core/screen/canvas'
import { UI } from '../../data/look/palette'
import { icon, orb } from '../../ui/parts/icons'
import { box, panel } from '../../ui/parts/panel'
import { DX, Y } from '../../ui/shop/plan'
import { text, width } from '../../ui/text/text'
import { tiny } from '../../ui/text/tiny'
import { SAMPLES, type Sample } from './data'

export type Rect = [x: number, y: number, w: number, h: number]
export type Feel = { st: (i: number) => number; jig: (i: number) => number; top: number }
export type Out = [box: Rect, hits: Rect[], pitch: number]
export type Layout = { name: string; says: string; draw: (g: Ctx, f: Feel) => Out }

const SLASH = [2, 2, 1, 0, 0]
export const IN = 4, GAP = 4, SPLIT = 6, PAD = 7, TX = PAD + 32, PRESS = UI.line, BUY = '#3d2f16', LIT = '#5e4a22'
export const cost = (s: Sample) => short(s.cost)
export const lv = (s: Sample) => s.of > 1 ? `${s.lv}/${s.of}` : ''
export const wide = (s: Sample) => s.done || s.lock ? 7 : width(cost(s)) + 7
export const NAME = Math.max(...SAMPLES.map(s => width(s.name)))
export const ink = (s: Sample, st: number) => s.done || s.lock ? UI.dim : st ? UI.gold : UI.text
export const face = (g: Ctx, x: number, y: number, w: number, h: number, st: number) => box(g, x, y, w, h, st ? UI.gold : UI.line, st > 1 ? PRESS : UI.panel)

export function drawer(g: Ctx, w: number, h: number): [number, number, Rect] {
  const x = DX - w - IN * 2
  panel(g, x, Y, w + IN * 2, h + IN * 2, UI.border, UI.night)
  return [x + IN, Y + IN, [x, Y, w + IN * 2, h + IN * 2]]
}

export function art(g: Ctx, s: Sample, cx: number, cy: number) {
  g.globalAlpha = s.ok || s.done ? 1 : s.lock ? .3 : .5
  s.art(g, cx, cy)
  g.globalAlpha = 1
}

export function end(g: Ctx, s: Sample, right: number, base: number, hot = false) {
  if (s.done) return icon(g, 'tick', right - 7, base - 6, UI.accent)
  if (s.lock) return icon(g, 'lock', right - 7, base - 7, UI.faint)
  const t = cost(s)
  orb(g, right - width(t) - 5, base - 4, s.ok ? '' : UI.dim)
  text(g, t, right, base, s.ok ? hot ? UI.gold : UI.text : UI.dim, 'r')
}

export const from = (g: Ctx, s: Sample, left: number, base: number, hot = false) => end(g, s, left + wide(s), base, hot)
export const mid = (g: Ctx, s: Sample, cx: number, base: number, hot = false) => end(g, s, Math.round(cx + wide(s) / 2), base, hot)

export function rank(g: Ctx, s: string, x: number, top: number, col: string) {
  const sx = x + s.indexOf('/') * 4
  tiny(g, s, x, top, col)
  for (const [c, k] of [[UI.panel, 1], [col, 0]] as const) {
    g.fillStyle = c
    SLASH.forEach((i, j) => g.fillRect(sx + i - k, top + j - k, 1 + k * 2, 1 + k * 2))
  }
}
