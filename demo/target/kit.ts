import type { Ctx } from '../../core/screen/canvas'
import type { Prey } from '../../world/creatures/prey'

export type Seen = { p: Prey; x: number; y: number; r: number; hot: boolean; mark: boolean; age: number; t: number }
export type Way = { name: string; line: string; ground?(g: Ctx, s: Seen): void; body?(g: Ctx, s: Seen): void; over?(g: Ctx, s: Seen): void }

const ovals = new Map<number, number[][]>(), SIDE = [[1, 0], [-1, 0], [0, 1], [0, -1]]

export function oval(rx: number, ry: number) {
  const k = rx * 999 + ry, inside = (x: number, y: number) => (x / (rx + .4)) ** 2 + (y / (ry + .4)) ** 2 <= 1
  if (!ovals.has(k)) {
    const out: number[][] = []
    for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) if (inside(x, y)) out.push([x, y, Math.atan2(y / ry, x / rx), +SIDE.some(([a, b]) => !inside(x + a, y + b))])
    ovals.set(k, out)
  }
  return ovals.get(k)!
}

export const held = (t: number, step: number, n: number) => Math.floor(t / step) % n
