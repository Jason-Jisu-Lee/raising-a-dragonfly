import { FIGHT } from '../../data/dragonfly/fight'
import { COLOR, type Color } from '../../data/dragonfly/colors'
import { BASE, CAP, SHARE, STAT, type Stat } from '../../data/dragonfly/stats'
import { ALSO, AREAS, cost, FLAT, KINDS, UPGRADES } from '../../data/lair/upgrades'
import { MOLT } from '../../data/game/molt'
import { QUESTS } from '../../data/game/quests'

const KEY = 'raising-a-dragonfly'
const fresh = () => ({
  blood: 0, quest: 0, count: 0, started: false, fed: false, tired: false, told: false, bird: false, points: 0, far: 1, color: COLOR as Color, vol: 5, fx: 5, mute: false, cheap: false, thrift: false, all: false, keep: true,
  time: 0, earned: 0, bought: 0, got: 0, deaths: 0, caught: {} as Record<string, number>, tally: {} as Record<string, number>, levels: {} as Record<string, number>,
  known: [] as string[], fresh: [] as string[], runs: 0, haul: 0, best: 0, lap: 0, deep: 0, mourned: false, looked: false, marked: false, rare: false, slot: 0, slain: [] as number[], luck: [] as number[], seat: {} as Record<string, number>, tips: [] as string[], most: 0, molts: 0, bulk: 0,
})

function read(key = KEY, none = '{}') {
  try {
    return JSON.parse(localStorage.getItem(key) ?? none)
  } catch {
    return JSON.parse(none)
  }
}

const SLOTS = KEY + '-slots'
export const slots:(Record<string, any> | null)[] = Array.from({ length: 3 }, (_, i) => read(SLOTS, '[]')[i] ?? null)

const { morph: was, ...kept } = read()
export const save = { ...fresh(), ...kept, ...import.meta.env.DEV && { vol: 0 } } as ReturnType<typeof fresh>
save.slot = Math.min(save.slot, slots.length - 1)
if (save.started) slots[save.slot] ??= { ...save, morph: was }
export const own = (s: Stat) => STAT[s]
const purse = () => Math.round(save.blood)
export const afford = (cost = Infinity) => purse() >= cost
export const spend = (cost: number) => Object.assign(save, { blood: Math.max(0, save.blood - cost), bought: save.bought + 1 })
export const level = (name: string) => save.levels[name] ?? 0
export const price = (name = '') => cost(name, level(name))
const per = (name: string) => AREAS.includes(name) ? save.far : KINDS.includes(name) ? Object.keys(save.caught).length : 1
export const gain = (name: string) => UPGRADES[name] ? UPGRADES[name][1] * per(name) * (SHARE.includes(UPGRADES[name][0]) && !FLAT.includes(name) ? BASE[UPGRADES[name][0]] : 1) : 0
export const extra = (name: string) => ALSO[name][1] * per(name) * (SHARE.includes(ALSO[name][0]) ? BASE[ALSO[name][0]] : 1)

export const morph = { t: 0, n: 0, bag: [] as number[], ...was }

export function grow() {
  Object.assign(STAT, BASE)
  for (const [name, [stat]] of Object.entries(UPGRADES)) if (!FLAT.includes(name)) STAT[stat] += gain(name) * level(name)
  for (const s of MOLT.stats) STAT[s] = +(STAT[s] + BASE[s] * save.bulk).toFixed(2)
  for (const name of FLAT) STAT[UPGRADES[name][0]] = +(STAT[UPGRADES[name][0]] + gain(name) * level(name)).toFixed(2)
  for (const [name, [stat]] of Object.entries(ALSO)) STAT[stat] += extra(name) * level(name)
  for (const [stat, most] of Object.entries(CAP)) STAT[stat as Stat] = Math.min(STAT[stat as Stat], most)
}
grow()

export function buy(name: string) {
  const cost = price(name)
  if (!cost || !afford(cost)) return
  spend(cost)
  save.levels[name] = level(name) + 1
  grow()
  store()
}

export function keep(i = save.slot) {
  slots[i] = JSON.parse(JSON.stringify({ ...save, morph, slot: i }))
  try {
    localStorage.setItem(SLOTS, JSON.stringify(slots))
  } catch {}
}

export function store() {
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...save, morph }))
  } catch {}
  keep()
}

export function adopt(kept: Partial<typeof save> = {}, grown?: Partial<typeof morph>) {
  Object.assign(save, fresh(), { slot: save.slot }, kept, { vol: save.vol, fx: save.fx, mute: save.mute, cheap: save.cheap, thrift: save.thrift, all: save.all })
  Object.assign(morph, { t: 0, n: 0, bag: [] }, grown)
  grow()
  store()
}

export const wipe = () => adopt()

export function claim() {
  const q = QUESTS[save.quest]
  if (q && save.count >= q.n) Object.assign(save, { quest: save.quest + 1, count: 0, blood: save.blood + q.blood, earned: save.earned + q.blood })
}

export function progress(kind: string, wait = false) {
  const q = QUESTS[save.quest]
  if (q?.kind !== kind) return
  save.count = Math.min(q.n, save.count + 1)
  if (!wait) claim()
}

export function fall(death = true) {
  save.deaths += +death
  save.blood = Math.floor(save.blood * (100 - FIGHT.loss) / 100)
  store()
}
