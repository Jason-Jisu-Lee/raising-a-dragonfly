export type Up = [name: string, says: string, art: string, cost: number]

export const EP = 30, MAX = 5, MAIN = 'General', MORE = 'More open on later Evolutions', LATER = 'Opens on a later Evolution'

export const GEN: Up[] = [
  ['Head Start', 'Begin each run with lifeblood', 'Greed', 5],
  ['Skip Ahead', 'Start runs past the early stages', 'Migration', 15],
  ['Inheritance', 'Keep some lifeblood between runs', 'Scavenger', 10],
  ['Another Dragonfly', 'One more Dragonfly joins the swarm', 'Dragonfly', 20],
  ['Salvage', 'Lifeblood back when the swarm dies', 'Spare Egg', 8],
  ['Long Memory', 'More EP from each Evolution', 'Compound Eyes', 40],
]

export const PILLARS: { name: string; art: string; change: string; items: Up[] }[] = [
  {
    name: 'Body', art: 'Thick Skin', change: 'Grows 15% bigger', items: [
      ['Base Health', '+1 base health per level', 'Strong Heart', 4],
      ['Base Stamina', '+50% of base stamina per level', 'Efficient Lungs', 6],
      ['More Molts', 'Up to 15 molts a run instead of 10', 'Molts', 12],
      ['Shed Skin', 'Full heal, once per run', 'Clean Molt', 9],
    ],
  },
  {
    name: 'Wings', art: 'Long Wings', change: 'Changes your wings', items: [
      ['Base Speed', '+25% of base speed per level', 'Long Wings', 4],
      ['Base Turning', '+50 degrees a second per level', 'Formation', 6],
      ['Second Wind', 'Refill stamina, once per minute', 'Second Wind', 10],
      ['Hover Lock', 'Hold still for a moment', 'Calm Water', 12],
    ],
  },
  {
    name: 'Fangs', art: 'Sharp Jaws', change: 'Changes your fangs', items: [
      ['Base Damage', '+1 base damage per level', 'Sharp Jaws', 4],
      ['Long Reach', 'Catches prey from 100% farther', 'Death Grip', 8],
      ['Snap', 'The next bite inflicts x3 damage', 'Clamp', 10],
      ['Lure', 'Pull the nearest prey closer', 'Marked Prey', 12],
    ],
  },
]

export const ALL = [...GEN, ...PILLARS.flatMap(p => p.items)]
