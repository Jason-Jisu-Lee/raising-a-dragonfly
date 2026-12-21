import { level, save } from '../../core/save/save'
import { ARMED, QUESTS } from '../../data/game/quests'
import { AFTER, BEFORE, DEEP, FIRST, GROWN, ONCE, REQUIRES, WAVE } from '../../data/lair/open'
import { levels } from '../../data/lair/upgrades'
import TABS from '../../data/lair/list.json'
import { said } from '../quest/quest'

let cap = Infinity
const gate = (tab: string, name: string) => AFTER[name] ?? (BEFORE[tab]?.includes(name) === false ? GROWN : '')
export const before = (kind = '') => {
  const i = QUESTS.findIndex(q => kind === ARMED ? q.arms : q.kind === kind)
  return !!kind && (i < 0 || Math.min(save.quest, cap) <= i)
}
const held = (tier: number) => tier > 1 && (!WAVE[tier] || before(WAVE[tier]))

export const freeze = (on: boolean) => void (cap = on ? said() : Infinity)
export const tied = () => save.fed && save.quest < QUESTS.findIndex(q => q.kind === 'auto')
export const early = () => !save.fed
export const veiled = (name: string) => early() && !FIRST[name] || before(AFTER[name])
export const listed = (peek: boolean) => [...TABS.filter(t => !veiled(t.name)), ...TABS.filter(t => peek && veiled(t.name))]
export const seen = (tab: string, it?: { name: string; tier: number }) => !!it && !veiled(tab) && !held(it.tier) && (!early() || !!FIRST[tab]?.includes(it.name)) && !before(gate(tab, it.name))
const far = (name: string) => !!ONCE[name] && before(ONCE[name][0])
export const short = (name = '') => [...(REQUIRES[name] ?? []).filter(n => level(n) < (DEEP[name] ?? 1)), ...far(name) ? [ONCE[name][1]] : []]
export const needs = (name: string) => far(name) ? ONCE[name][1] : `Requires ${REQUIRES[name].join(' and ')}${DEEP[name] ? ' level ' + DEEP[name] : ''}`
export const full = (name: string) => level(name) >= (levels(name) || Infinity)
