import { clamp } from '../../core/math/clamp'
import { short } from '../../core/math/num'
import { level } from '../../core/save/save'
import type { Ctx } from '../../core/screen/canvas'
import { COUNT } from '../../data/lair/open'
import { levels } from '../../data/lair/upgrades'
import { UI } from '../../data/look/palette'
import { H } from '../../data/look/screen'
import { hue, MANUAL, rows as lines } from '../lair/about'
import { moves, skill } from '../lair/skill'
import { rows, stats, sways } from '../lair/stats'
import { demand } from '../parts/demand'
import { orb } from '../parts/icons'
import { panel } from '../parts/panel'
import { keyed } from '../text/keyed'
import { text, width } from '../text/text'

type Item = { name: string; text: string; off?: boolean }

const WIDE = 193, IN = 6, tables = new Map<string, ReturnType<typeof stats>>()

export function upgradeCard(g: Ctx, it: Item, table: boolean, right: number, top: number, cost: number | undefined, ok: boolean, need: string) {
  table &&= sways(it.name)
  const say = lines(it, WIDE - IN * 2), play = moves(it.name), hand = MANUAL.test(it.text), n = level(it.name), of = levels(it.name)
  const tall = 22 + +hand * 12 + say.length * 11 + +!!need * 22 + (play ? 120 : table ? rows(it.name).length * 10 + 12 : 2)
  const x = Math.max(4, right - WIDE), y = clamp(top, 4, H - tall - 4), p = short(cost ?? 0)
  let at = y + 27
  panel(g, x, y, WIDE, tall, UI.faint, UI.panel)
  text(g, it.name, x + IN, y + 14, it.off ? UI.soon : hue(it.name))
  if (n && COUNT.includes(it.name)) text(g, String(n + 1), x + IN + 5 + width(it.name), y + 14, UI.dim)
  else if (n && of > 1) text(g, isFinite(of) ? `${n}/${of}` : String(n), x + IN + 5 + width(it.name), y + 14, UI.dim)
  else if (n) text(g, '(Owned)', x + IN + 4 + width(it.name), y + 14, UI.accent)
  if (cost) text(g, p, x + WIDE - IN, y + 14, ok ? UI.text : UI.dim, 'r'), orb(g, x + WIDE - IN - 5 - width(p), y + 10, ok ? '' : UI.dim)
  if (hand) text(g, 'Manual', x + IN, at, UI.ally), at += 12
  say.forEach(([line, red], i) => keyed(g, line, x + IN, at + i * 11, red ? UI.foe : UI.text))
  at += say.length * 11
  if (need) demand(g, need, x + IN, at - 5), at += 22
  if (play) {
    g.save()
    g.translate(x + (WIDE - 176 >> 1) - 394, at - 46)
    skill(g, it.name)
    g.restore()
  } else if (table) {
    const key = x + ' ' + at
    if (!tables.has(key)) tables.set(key, stats(x + IN, at - 8, WIDE - IN * 2))
    tables.get(key)!.draw(g, it.name)
  }
}
