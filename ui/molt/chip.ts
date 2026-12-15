import { blend, type Ctx } from '../../core/screen/canvas'
import { UI } from '../../data/look/palette'
import { box } from '../parts/panel'
import { text, width } from '../text/text'
import { icon } from './icon'
import { B, count, fit, R, SEC } from './plan'

const TALL = 17, Y = B - TALL

export function chip(g: Ctx, t: number, _of: number, n: string, pop: number) {
  const w = 32 + SEC + width(n), x = R - w
  box(g, x, Y, w, TALL, pop ? blend(UI.line, UI.gold, pop) : UI.line, UI.night)
  icon(g, x + 3, Y + 3)
  count(g, n, R - SEC - 14, Y + 12, pop)
  g.fillStyle = UI.line
  g.fillRect(R - SEC - 10, Y + 4, 1, 9)
  text(g, Math.ceil(t) + 's', R - 5, Y + 12, UI.text, 'r')
  fit(x, Y, w, TALL)
}
