import type { Ctx } from '../../core/screen/canvas'
import { HARM } from '../../data/game/hints'
import { UI } from '../../data/look/palette'
import { text, width } from '../text/text'

export function harm(g: Ctx, n: string, x: number, y: number, w: number, hot: boolean) {
  const k = HARM.look, a = g.globalAlpha
  if (k === 5) g.globalAlpha = a * .28, g.fillStyle = UI.foe, g.fillRect(x - 3, y - 9, w + 6, 12), g.globalAlpha = a
  text(g, n, x, y, hot ? UI.accent : k === 1 ? UI.gold : k === 2 ? UI.foe : UI.text)
  if (k === 3) text(g, 'New', x + width(n) + 4, y, UI.gold)
  if (k === 4 && !hot) g.globalAlpha = a * (.5 + .5 * Math.sin(performance.now() / 250)), text(g, n, x, y, UI.gold), g.globalAlpha = a
}
