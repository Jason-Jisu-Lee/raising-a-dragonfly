import { clamp } from '../../core/math/clamp'
import type { Ctx } from '../../core/screen/canvas'

export type Spot = { x: number; y: number; w: number; box: number[]; name: string; n: number; cx: number; cy: number; pay: string; px: number; py: number }
export type Look = (g: Ctx, a: number, c: number, r: number, draw: (g: Ctx, dy?: number, up?: number) => void, s: Spot, got: number) => void

export function swell(t: number, up: number, hold: number, down: number) {
  const k = clamp(Math.min(t / up, (up + hold + down - t) / down))
  return k * k * (3 - 2 * k)
}
