import type { Kind } from '../enemies/enemies'

export const REVEAL = 2, ARMED = 'armed', LINGER = 1.5
export const QUESTS: { kind: Kind | 'look' | 'self' | 'lair' | 'dart' | 'auto' | 'hatch' | 'marsh' | 'molts' | 'giant' | 'evolve' | 'demo' | `buy ${Kind}`; n: number; blood: number; text: string; hint?: string; gives?: string; arms?: boolean }[] = [
  { kind: 'fruitfly', n: 3, blood: 5, text: 'Kill 3 Fruit Flies' },
  { kind: 'look', n: 1, blood: 5, text: 'View Fruit Fly details by clicking it' },
  { kind: 'self', n: 1, blood: 8, text: 'View Dragonfly details' },
  { kind: 'lair', n: 1, blood: 20, text: 'Visit the Lair', hint: '(Hold the Lair button)' },
  { kind: 'dart', n: 3, blood: 20, text: 'Catch a prey using Dart' },
  { kind: 'buy moth', n: 1, blood: 20, text: 'Unlock Moth' },
  { kind: 'moth', n: 3, blood: 50, text: 'Kill 3 Moths' },
  { kind: 'buy mayfly', n: 1, blood: 75, text: 'Unlock Mayfly' },
  { kind: 'mayfly', n: 1, blood: 0, gives: 'Lair Expansion', arms: true, text: 'Kill 1 Mayfly' },
  { kind: 'auto', n: 1, blood: 125, text: 'Learn Auto-Target from the Lair' },
  { kind: 'ladybug', n: 1, blood: 0, gives: 'Unlock the ability to buy upgrades from the Lair without returning', text: 'Kill 1 Ladybug' },
  { kind: 'hatch', n: 1, blood: 300, text: 'Hatch a second Dragonfly at the Lair' },
  { kind: 'butterfly', n: 3, blood: 350, text: 'Kill 3 Butterflies' },
  { kind: 'junebeetle', n: 3, blood: 400, text: 'Kill 3 June Beetles' },
  { kind: 'bumblebee', n: 3, blood: 500, text: 'Kill 3 Bumblebees' },
  { kind: 'marsh', n: 1, blood: 0, gives: 'Lair Expansion', text: 'Reach Marsh for the first time' },
  { kind: 'molts', n: 1, blood: 0, gives: 'Unlock ???', text: 'Learn Molts from the Lair' },
  { kind: 'giant', n: 1, blood: 0, gives: '???', text: 'Kill 1 Giant Cicada' },
  { kind: 'evolve', n: 1, blood: 0, gives: '???', text: 'Evolve' },
  { kind: 'rhinocerosbeetle', n: 3, blood: 1, text: 'Kill 3 Rhinoceros Beetle' },
  { kind: 'demo', n: 1, blood: 0, gives: '???', text: 'Complete the demo' },
]
