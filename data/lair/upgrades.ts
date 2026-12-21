import type { Stat } from '../dragonfly/stats'
import { DEG } from '../dragonfly/flight'
import TABS from './list.json'

const GIVES: Record<string, [stat: Stat, each: number]> = {
  'Sharp Jaws': ['power', .25],
  'Strong Heart': ['health', .25],
  'Thick Skin': ['health', 1],
  'Hard Shell': ['armor', 1],
  'Long Wings': ['speed', .1],
  'Efficient Lungs': ['stamina', .12],
  'Fast Recovery': ['rest', .1],
  'Slow Mend': ['mend', 1],
  'Fast Mend': ['haste', 1],
  'Molts': ['molt', 1],
  'Dart': ['dart', 1],
  'Ambush': ['ambush', 1],
  'Dive Strike': ['dive', 1],
  'Auto Target': ['auto', 1],
  'Quick Target': ['quick', 1],
  'Auto Dart': ['autodart', 1],
  'Clamp': ['clamp', 1],
  'Auto Clamp': ['autoclamp', 1],
  'Compound Eyes': ['eyes', 1],
  'Perch Hunter': ['perch', 2],
  'Chain Dart': ['again', 1],
  'Wing Clip': ['clip', 1],
  'Refuel': ['fuel', 1],
  'Second Wind': ['wind', 1],
  'Double Bite': ['twice', .2],
  'Death Grip': ['grip', 1],
  'Bleed': ['bleed', 1],
  'Sixth Sense': ['sixth', 1],
  'Dragonfly': ['mates', 1],
  'Marked Prey': ['lead', 1],
  'Pack Hunt': ['pack', 1],
  'Second Helping': ['tenth', .25],
  'Ghost Prey': ['ghost', 1],
  'Quick Hatch': ['egg', 5],
  'Evasion': ['dodge', .05],
  'Counter': ['counter', 1],
  'Frenzy': ['frenzy', 1],
  'Blood Rush': ['rush', 1],
  'Formation': ['form', 1],
  'Standby': ['standby', 1],
  'Surround': ['ring', 1],
  'Scavenger': ['scavenge', 1],
  'Overkill': ['overkill', 1],
  'Trophy': ['trophy', 1],
  'Calm Water': ['calm', 1],
  'Adaptation': ['adapt', 1],
  'Migration': ['power', .25],
  'Nectar Mist': ['mist', 1],
  'Nectar Mist Spray': ['spray', 1],
  'Siphon': ['bounty', 1],
  'Drain': ['bounty', 2],
  'Clean Kill': ['clean', 1],
  'Greed': ['greed', .25],
  'First Blood': ['power', .05],
  'Marked Bounty': ['wanted', 1],
  'Golden Luck': ['gold', .025],
  'Golden Blood': ['rich', .2],
}
const ITEMS = TABS.flatMap(t => t.items), COST: Record<string, number[]> = Object.fromEntries(ITEMS.filter(i => i.cost.length).map(i => [i.name, i.cost]))

export const FLAT = ['Thick Skin']
export const AREAS = ['Migration'], KINDS = ['First Blood']
export const ALSO:Record<string, [stat: Stat, each: number]> = { 'Long Wings': ['turn', 10 / DEG], 'Migration': ['health', .25], 'First Blood': ['health', .05] }
export const UPGRADES: Record<string, [stat: Stat, each: number, cost: number[]]> = Object.fromEntries(Object.entries(GIVES).map(([name, give]) => [name, [...give, COST[name] ?? []]]))
const GROW: Record<string, number> = Object.fromEntries(ITEMS.filter(i => i.grow).map(i => [i.name, i.grow]))
export const cost = (name: string, n: number) => GROW[name] ? Math.ceil(UPGRADES[name][2][0] * GROW[name] ** n) : UPGRADES[name]?.[2][n]
export const levels = (name: string) => GROW[name] ? Infinity : UPGRADES[name]?.[2].length ?? 0
