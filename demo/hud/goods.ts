import { sound } from '../../audio/player/sound'
import { afford, buy, price, save } from '../../core/save/save'
import { barred, fee, lacks, unlock } from '../../core/save/wild'
import { PREY } from '../../data/enemies/enemies'
import { WILD } from '../../data/game/wild'
import TABS from '../../data/lair/list.json'
import { full, short as wants } from '../../ui/lair/rules'
import { coming } from '../../ui/shop/prey'
import { where } from '../../world/place/place'
import { sim } from './field'
import { now, st, type Item } from './kit'

export const LAIR = TABS.filter(t => t.side === 'Lair'), NAMES = ['Prey', ...LAIR.map(t => t.name)]
export const bill = (name: string) => wants(name).length ? undefined : price(name)
export const items = (tab: string): Item[] => (LAIR.find(t => t.name === tab)?.items ?? []).filter(it => !it.off && (save.all || !full(it.name)))
  .sort((a, b) => save.cheap && (bill(a.name) ?? Infinity) - (bill(b.name) ?? Infinity) || 0)
export const wild = () => coming().slice(0, 2), locks = () => Math.max(0, coming().length - 2)
export const can = () => afford(fee(coming()[0])) && !barred(coming()[0])
const no = (id: string) => (Object.assign(st, { jig: id, at: now() }), sound('tired'))

export function learn(it: Item) {
  const c = bill(it.name)
  if (!c || !afford(c)) return no('up:' + it.name)
  buy(it.name)
  sound('buy')
  if (it.name === 'Dragonfly') sim.herd.eggs.push(0)
}

export function hunt(i: number) {
  const w = WILD[save.got]
  if (i) return
  if (barred(w) || lacks(w) && afford(fee(w))) return no('prey:0')
  const got = unlock()
  if (!got) return no('prey:0')
  sound('buy')
  if (got.kind && PREY[got.kind].stage === where.stage) sim.prey.join(got.kind)
}
