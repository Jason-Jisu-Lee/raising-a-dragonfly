import { clamp } from '../../core/math/clamp'
import type { Ctx } from '../../core/screen/canvas'
import { UI } from '../../data/look/palette'
import { W } from '../../data/look/screen'
import { text } from '../text/text'

export function banner(g: Ctx, title: string, lines: string[], u: number, hold: number) {
  g.globalAlpha = clamp(Math.min(u / .25, (hold - u) / .4))
  text(g, title, W / 2, 72, UI.gold, 'c', UI.panel)
  lines.forEach((line, i) => text(g, line, W / 2, 88 + i * 12, UI.text, 'c', UI.panel))
  g.globalAlpha = 1
}
