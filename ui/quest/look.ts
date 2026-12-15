import { clamp } from '../../core/math/clamp'
import type { Ctx } from '../../core/screen/canvas'
import { FOREST } from '../../data/look/palette'
import { text } from '../text/text'

export type Spot = { x: number; y: number; w: number; box: number[]; name: string; n: number; cx: number; cy: number; pay: string; px: number; py: number }
export type Look = (g: Ctx, a: number, c: number, r: number, draw: (g: Ctx, dy?: number, up?: number) => void, s: Spot, got: number) => void

export const HI = FOREST.yellow, tally = (s: Spot, got: number) => `${got} / ${s.n}`
export const blink = (t: number, times: number, p = .5) => +(t >= 0 && t < times * p && t % p < p / 2)

export function swell(t: number, up: number, hold: number, down: number) {
  const k = clamp(Math.min(t / up, (up + hold + down - t) / down))
  return k * k * (3 - 2 * k)
}

export function tint(g: Ctx, str: string, x: number, y: number, k: number) {
  if (!k) return
  g.globalAlpha = k
  text(g, str, x, y, HI)
  g.globalAlpha = 1
}
