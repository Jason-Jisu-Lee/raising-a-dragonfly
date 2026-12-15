import { clamp } from '../../core/math/clamp'
import type { Ctx } from '../../core/screen/canvas'
import { TIPS as T } from '../../data/game/hints'
import { UI } from '../../data/look/palette'
import { panel } from '../parts/panel'
import { text, width } from '../text/text'
import { wrap } from '../text/wrap'

export function tip(g: Ctx, say: string, u: number, hold: number) {
  const lines = wrap(say, T.wide), w = Math.max(...lines.map(width)) + 15, h = lines.length * 11 + 12, k = 1 - clamp(Math.min(u / T.slide, (hold - u) / T.slide)), left = Math.round(T.x - (w + T.x) * k * k)
  panel(g, left, T.y, w, h, UI.line, T.fill)
  g.fillStyle = UI.accent
  g.fillRect(left + 3, T.y + 3, 2, h - 6)
  lines.forEach((l, i) => text(g, l, left + 9, T.y + 12 + i * 11, UI.text))
  g.fillRect(left + 9, T.y + h - 5, Math.round((w - 15) * clamp(1 - u / hold)), 1)
}
