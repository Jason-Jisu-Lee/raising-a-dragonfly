import type { Ctx } from '../../core/screen/canvas'
import { TONES } from '../../data/place/pondart'
import { place } from './place'

export function glints(g: Ctx, t: number) {
  const { sparks, look } = place()
  for (const [x, y, len, ph] of sparks) {
    const k = (t * .5 + ph) % 6
    if (k > 2) continue
    g.fillStyle = look.water[k > .5 && k < 1.5 ? 4 : 3]
    g.fillRect(x + Math.floor(k * 2), y, len, 1)
  }
  for (const [x, y, len, tone, ph, bend] of (globalThis as { pondart?: { drift?: number[][] } }).pondart?.drift ?? []) {
    const k = Math.floor(t * 5 + ph) % 40
    if (k >= 22) continue
    const n = Math.round(len * Math.min(1, (k + 1) / 5, (22 - k) / 5)), q = n >> 2, at = x + k
    g.fillStyle = TONES[tone + 3]
    g.fillRect(at, y + bend, q, 1)
    g.fillRect(at + q, y, n - 2 * q, 1)
    g.fillRect(at + n - q, y + bend, q, 1)
    if (k > 5 && k < 16) {
      g.fillStyle = TONES[tone + 5]
      g.fillRect(at + q + 1, y, Math.max(1, n - 2 * q >> 1), 1)
    }
  }
}
