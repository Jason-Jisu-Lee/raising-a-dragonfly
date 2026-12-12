import { clamp } from '../../core/math/clamp'
import { afford } from '../../core/save/save'
import type { Ctx } from '../../core/screen/canvas'
import { H } from '../../data/look/screen'
import { foe } from '../../ui/enemy/card'
import { MANUAL, rows as say } from '../../ui/lair/about'
import { needs, short as wants } from '../../ui/lair/rules'
import { moves } from '../../ui/lair/skill'
import { rows as table } from '../../ui/lair/stats'
import { details } from '../../ui/parts/details'
import { upgradeCard } from '../../ui/shop/card'
import { bill } from './goods'
import { st, type Pin } from './kit'

export function card(g: Ctx, { x, y, it, table: t = false, w }: Pin) {
  if (w?.kind) return void details(g, foe(w.kind), tall => [x, clamp(y - 2, 4, H - tall - 4)], st.mx, st.my)
  if (!it) return
  const c = bill(it.name), need = wants(it.name).length ? needs(it.name) : ''
  const tall = 22 + +MANUAL.test(it.text) * 12 + say(it, 213).length * 11 + +!!need * 22 + (moves(it.name) ? 120 : t ? table(it.name).length * 10 + 12 : 2), top = clamp(y - 2, 4, H - tall - 4)
  upgradeCard(g, it, t, x + 113.5, top + tall, c, afford(c), need)
}
