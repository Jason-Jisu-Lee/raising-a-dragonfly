import type { Ctx } from '../../core/screen/canvas'
import { HARM } from '../../data/game/hints'
import { UI } from '../../data/look/palette'
import { text } from '../text/text'

export function harm(g: Ctx, n: string, x: number, y: number, w: number, hot: boolean) {
  const a = g.globalAlpha
  g.globalAlpha = a * HARM.see
  g.fillStyle = UI.foe
  g.fillRect(x - 3, y - 9, w + 6, 12)
  g.globalAlpha = a
  text(g, n, x, y, hot ? UI.accent : UI.text)
}
