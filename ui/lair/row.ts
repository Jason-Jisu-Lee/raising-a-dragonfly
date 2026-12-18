import { short } from '../../core/math/num'
import { level } from '../../core/save/save'
import type { Ctx } from '../../core/screen/canvas'
import { FOREST, UI } from '../../data/look/palette'
import { COUNT, SPECIAL } from '../../data/lair/open'
import { levels, UPGRADES } from '../../data/lair/upgrades'
import { badge } from '../parts/badge'
import { frame } from '../parts/frame'
import { pulse } from '../parts/pulse'
import { glow } from '../shop/goal'
import { icon, orb } from '../parts/icons'
import { text, width } from '../text/text'

export const CW = 196, CH = 17, NAME = 22

export function row(g: Ctx, it: { name: string; off?: boolean }, x: number, y: number, hot: boolean, known: boolean, c: number | undefined, ok: boolean, shut: boolean, jig: number) {
  const p = short(c ?? 0), n = level(it.name), of = levels(it.name), rare = SPECIAL.includes(it.name)
  frame(g, x, y, CW, CH, hot)
  pulse(g, glow(it.name), x, y, CW, CH)
  g.fillStyle = FOREST.pink
  if (!known) g.fillRect(x, y, 2, CH)
  badge(g, it.name, x + 5, y + 2)
  text(g, it.name, x + NAME, y + 12, it.off ? UI.soon : !known ? FOREST.pink : UPGRADES[it.name] && !c && !shut ? UI.dim : rare ? UI.rare : hot && !shut ? UI.gold : UI.text)
  if (shut) icon(g, 'lock', x + CW - 13 + jig, y + 5, jig ? UI.text : UI.faint)
  if (n && COUNT.includes(it.name)) text(g, String(n + 1), x + NAME + 5 + width(it.name), y + 12, UI.dim)
  else if (n && of > 1) text(g, isFinite(of) ? `${n}/${of}` : String(n), x + NAME + 5 + width(it.name), y + 12, UI.dim)
  if (!c) return
  text(g, p, x + CW - 7 + jig, y + 12, ok ? UI.text : UI.dim, 'r')
  orb(g, x + CW - 12 - width(p) + jig, y + 8, ok ? '' : UI.dim)
}
