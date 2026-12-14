import { afford, price, save } from '../../core/save/save'
import type { Ctx } from '../../core/screen/canvas'
import { PREY, type Kind } from '../../data/enemies/enemies'
import TABS from '../../data/lair/list.json'
import { levels } from '../../data/lair/upgrades'
import { full, needs, short } from '../../ui/lair/rules'
import { badge } from '../../ui/parts/badge'
import { critter } from '../../ui/parts/critter'
import { where } from '../../world/place/place'

export type Sample = { name: string; item?: { name: string; text: string }; kind?: Kind; lv: number; of: number; cost: number; ok: boolean; lock: boolean; done: boolean; fresh: boolean; need: string; art: (g: Ctx, cx: number, cy: number) => void }

const NAMES = ['Fast Recovery', 'Sharp Jaws', 'More Efficient Lungs', 'Stronger Heart', 'Long Wings', 'Sharper Jaws', 'Efficient Lungs', 'Longer Wings', 'Thick Skin'], KINDS: Kind[] = ['ladybug', 'butterfly']
Object.assign(save, { blood: 1200, levels: { 'Sharp Jaws': 3, 'Efficient Lungs': 6, 'More Efficient Lungs': 1, 'Long Wings': 10, 'Thick Skin': 1 } })
where.stage = 1

function up(name: string): Sample {
  const lock = short(name).length > 0, done = full(name), cost = price(name) ?? 0, ok = !lock && !done && afford(cost), lv = save.levels[name] ?? 0
  return { name, item: TABS.flatMap(t => t.items).find(it => it.name === name), lv, of: levels(name), cost, ok, lock, done, fresh: ok && !lv, need: lock ? needs(name) : '', art: (g, cx, cy) => badge(g, name, cx - 13, cy - 13, 2) }
}

function prey(kind: Kind, i: number): Sample {
  const img = critter(kind), cost = PREY[kind].unlock
  return { name: PREY[kind].name, kind, lv: 0, of: 0, cost, ok: !i && afford(cost), lock: !!i, done: false, fresh: false, need: '', art: (g, cx, cy) => g.drawImage(img, cx - (img.width >> 1), cy - (img.height >> 1)) }
}

export const SAMPLES = [...NAMES.map(up), ...KINDS.map(prey)], FIRST = NAMES.length
