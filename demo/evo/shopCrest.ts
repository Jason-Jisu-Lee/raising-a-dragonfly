import type { Ctx } from '../../core/screen/canvas'
import { UI } from '../../data/look/palette'
import { text } from '../../ui/text/text'
import { PILLARS } from './shopData'
import { icon } from './shopIcons'
import { zone } from './shopKit'

const R = 29

function diamond(g: Ctx, cx: number, cy: number, r: number, col: string) {
  g.fillStyle = col
  for (let j = 0; j < r; j++) g.fillRect(cx - r + j, cy + j, 2 * (r - j), 1), g.fillRect(cx - r + j, cy - 1 - j, 2 * (r - j), 1)
}

export function crest(g: Ctx, p: number, cx: number, cy: number, own: boolean, hot: boolean, up: boolean, art: string[]) {
  const ink = hot ? UI.gold : own ? UI.rare : UI.faint
  zone(`pillar:${p}`, cx - R, cy - R - (up ? 13 : 0), 2 * R, 2 * R + 13)
  ;[ink, UI.night, own || hot ? ink : UI.line, UI.panel].forEach((c, i) => diamond(g, cx, cy, R - [0, 2, 4, 5][i], c))
  g.globalAlpha = own || hot ? 1 : .45
  icon(g, art, cx, cy)
  g.globalAlpha = 1
  text(g, PILLARS[p].name, cx, up ? cy - R - 5 : cy + R + 10, hot ? UI.gold : own ? UI.rare : UI.dim, 'c', UI.panel)
}
