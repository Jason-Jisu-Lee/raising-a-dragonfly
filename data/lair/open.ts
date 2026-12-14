import { ARMED } from '../game/quests'

export const COUNT = ['Dragonfly'], WAVE: Record<number, string> = { 2: 'marsh' }
export const AFTER: Record<string, string> = {
  ...Object.fromEntries(['Perch Hunter', 'Chain Dart', 'Wing Clip', 'Refuel', 'Auto Dart', 'Double Bite', 'Marked Prey', 'Swarm', 'Appetite', 'Clean Kill', 'Sharper Jaws', 'Stronger Heart', 'Longer Wings', 'More Efficient Lungs', 'Fast Recovery', 'Molts', 'Sixth Sense', 'Pack Hunt', 'Second Helping', 'Golden Luck', 'Golden Blood', 'Slow Mend'].map(n => [n, 'mayfly'])), 'Strong Heart': ARMED, Bleed: 'marsh', Wildlife: 'marsh',
}, GROWN = 'mayfly'
export const BEFORE: Record<string, string[]> = { Instinct: ['Dart', 'Clamp', 'Ambush'] }
export const REQUIRES: Record<string, string[]> = {
  Dragonfly: ['Auto Target', 'Auto Dart'], 'Sharper Jaws': ['Sharp Jaws'], 'Stronger Heart': ['Strong Heart'], 'Longer Wings': ['Long Wings'], 'More Efficient Lungs': ['Efficient Lungs'],
  Drain: ['Siphon'], 'Golden Luck': ['Drain'], 'Golden Blood': ['Drain'], 'Second Helping': ['Siphon'], 'Strong Heart': ['Sharp Jaws'], 'Slow Mend': ['Strong Heart'], 'Marked Prey': ['Auto Target'], 'Quick Target': ['Auto Target'],'Nectar Mist Spray': ['Nectar Mist'], Surround: ['Pack Hunt'], Scavenger: ['Bleed'], 'Marked Bounty': ['Auto Target'], 'Clean Molt': ['Molts'], 'Compound Eyes': ['Ambush'],
}, DEEP: Record<string, number> = { 'Strong Heart': 6, 'Slow Mend': 3, 'Sharper Jaws': 6, 'Stronger Heart': 6, 'Longer Wings': 6, 'More Efficient Lungs': 6, 'Second Helping': 2 }
export const GOALS: Record<string, string> = { 'Auto Target': 'auto', Dragonfly: 'hatch', Molts: 'molts' }, BARRED: Record<string, string> = { bumblebee: 'Dragonfly' }
export const NEEDS: Record<string, [name: string, level: number]> = { junebeetle: ['Wing Clip', 1], bumblebee: ['Strong Heart', 1], Marsh: ['Slow Mend', 1] }
export const SPECIAL = ['Molts']
export const ONCE: Record<string, [kind: string, say: string]> = { Molts: ['marsh', 'Reach Marsh once'] }
export const LESSON = [['Anatomy', 'Sharp Jaws'], ['Anatomy', 'Long Wings'], ['Instinct', 'Dart']]
export const FIRST: Record<string, string[]> = { Anatomy: ['Sharp Jaws', 'Long Wings', 'Efficient Lungs'], Instinct: ['Dart', 'Clamp', 'Ambush'] }
