import { shake } from '../../core/math/shake'
import type { Ctx } from '../../core/screen/canvas'
import type { Wild } from '../../data/game/wild'
import { UI } from '../../data/look/palette'

export type Item = { name: string; text: string; off?: boolean; tier: number }
export type Pin = { x: number; y: number; it?: Item; table?: boolean; w?: Wild }
type Zone = [id: string, x: number, y: number, w: number, h: number]

let zones: Zone[] = [], last: Zone[] = []
export const now = () => performance.now() / 1000
export const st = { v: 0, tab: 'Prey', top: 0, out: 0, shut: false, menu: false, been: false, gone: 0, jig: '', at: -9, aim: false, mx: -1, my: -1, view: [0, 0, 0, 0, 0, 1], pin: null as Pin | null, closed: new Set<string>(), heads: {} as Record<string, number>, later: [] as ((g: Ctx) => void)[] }
export const zone = (id: string, x: number, y: number, w: number, h: number, top = -1e9, low = 1e9) => {
  const a = Math.max(y, top), b = Math.min(y + h, low)
  if (b > a) zones.push([id, x, a, w, b - a])
}
export const hit = (x: number, y: number) => last.filter(([, a, b, w, h]) => x >= a && x < a + w && y >= b && y < b + h).pop()?.[0] ?? ''
export const flip = () => void ([last, zones] = [zones, []])
export const jig = (id: string) => st.jig === id ? shake(now() - st.at, .24) : 0
export const slide = (far: number) => -Math.round(st.out * st.out * (3 - 2 * st.out) * far)
export const tri = (g: Ctx, x: number, y: number, way: number, col: string = UI.text) => [0, 1, 2].forEach(i => (g.fillStyle = col, way ? g.fillRect(way > 0 ? x + i : x + 2 - i, y + i, 1, 5 - 2 * i) : g.fillRect(x + i, y + i, 5 - 2 * i, 1)))
export function clip(g: Ctx, x: number, y: number, w: number, h: number, draw: () => void) {
  g.save()
  g.beginPath()
  g.rect(x, y, w, h)
  g.clip()
  draw()
  g.restore()
}
export function bar(g: Ctx, x: number, y: number, h: number, full: number) {
  if (full <= h) return
  const thumb = Math.max(8, Math.round(h * h / full)), at = Math.round(st.top / (full - h) * (h - thumb))
  g.fillStyle = UI.line
  g.fillRect(x, y, 2, h)
  g.fillStyle = UI.dim
  g.fillRect(x, y + at, 2, thumb)
}
