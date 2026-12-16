import type { Ctx } from '../screen/canvas'

export type Scene = {
  enter(): void
  update(dt: number, t: number): void
  draw(g: Ctx, t: number): void
  over(g: Ctx, k: number): void
  key(k: string): boolean
  unkey(k?: string): void
  hover(x: number, y: number): boolean
  click(x: number, y: number, b?: number): void
  lift(): void
  roll(d: number): boolean
  away?(): void
  leave?(): void
}
