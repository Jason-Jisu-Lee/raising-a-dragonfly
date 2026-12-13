import type { Ctx } from '../../core/screen/canvas'
import { UI } from '../../data/look/palette'
import { text, width } from '../text/text'
import { panel } from './panel'

export function note(g: Ctx, lines: string[], x: number, y: number, right = false, up = false, w = Math.max(...lines.map(width)) + 10, plain = false, head = UI.text) {
  const h = lines.length * 11 + 7, left = Math.round(right ? x - w : x), top = Math.round(up ? y - h : y)
  panel(g, left, top, w, h, UI.faint, UI.panel)
  lines.forEach((l, i) => text(g, l, left + 5, top + 12 + i * 11, !i ? head : plain ? UI.text : UI.accent))
}
