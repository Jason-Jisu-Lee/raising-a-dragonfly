import type { Ctx } from '../../core/screen/canvas'
import { UI } from '../../data/look/palette'
import { key } from '../../ui/parts/key'
import { text, width } from '../../ui/text/text'
import { FIVE } from './row'
import { SAY } from './words'

const X0 = Math.round(FIVE[0] - (width(SAY.hold) + 15) / 2), Y0 = FIVE[1] - 28

export function prompt(g: Ctx, down: boolean) {
  text(g, SAY.hold, X0, Y0, UI.text, undefined, UI.panel)
  key(g, X0 + width(SAY.hold) + 4, Y0 - 9, '5', down)
}
