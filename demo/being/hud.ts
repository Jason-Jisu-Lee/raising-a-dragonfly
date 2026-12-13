import type { Ctx } from '../../core/screen/canvas'
import { UI } from '../../data/look/palette'
import { blood } from '../../ui/blood/blood'
import { gauge } from '../../ui/parts/bar'
import { disc } from '../../ui/parts/disc'
import { gem } from '../../ui/parts/icons'
import { SPOT } from '../../ui/recall/button'
import { text } from '../../ui/text/text'

const [CX, CY] = SPOT

export function hud(g: Ctx) {
  blood(g, 18400, false, false)
  text(g, 'Kill 5 Hornets', 12, 45, UI.text, undefined, UI.panel)
  gauge(g, 12, 52, 64, .4, UI.accent)
  text(g, '2 / 5', 82, 58, UI.accent, undefined, UI.panel)
  disc(g, CX, CY, 16, UI.line)
  gem(g, CX, CY, UI.dim, 6)
}
