export type Up = [name: string, says: string, art: string, cost: number]
type New = [name: string, says: string, art: string]

export const EP = 30, MAX = 5, MORE = 'More open on later Evolutions', LATER = 'Opens on a later Evolution'

export const GROUPS: Up[][] = [
  [
    ['Head Start', 'Begin each run with lifeblood', 'Greed', 5],
    ['Base Damage', '+1 base damage', 'Sharp Jaws', 5],
    ['Base Health', '+1 base health', 'Strong Heart', 5],
    ['Inheritance', 'Keep some lifeblood between runs', 'Scavenger', 10],
    ['Salvage', 'Lifeblood back when the swarm dies', 'Spare Egg', 8],
    ['Base Speed', '+25% of the starting speed', 'Long Wings', 12],
  ],
  [
    ['Skip Ahead', 'Start runs past the early stages', 'Migration', 60],
    ['Another Dragonfly', 'One more Dragonfly joins the swarm', 'Dragonfly', 80],
    ['Base Stamina', '+50% of the starting stamina', 'Efficient Lungs', 60],
    ['Base Turning', 'Turning +50 degrees a second', 'Formation', 70],
    ['Long Reach', 'Catches prey from 100% farther', 'Auto Target', 90],
    ['Quick Hatch', 'Fallen Dragonflies return sooner', 'Clean Molt', 100],
  ],
  [
    ['Long Memory', 'More EP from each Evolution', 'Compound Eyes', 300],
    ['Open Sky', 'Room for more than five Dragonflies', 'Pack Hunt', 450],
    ['Auto Hunt', 'Dragonflies hunt on their own', 'Auto Dart', 600],
    ['Fury', 'x2 damage', 'Sharper Jaws', 750],
    ['Vigor', 'x2 health', 'Stronger Heart', 750],
    ['Feast', 'x2 lifeblood', 'Golden Blood', 1000],
  ],
]
export const GEN = GROUPS.flat()

export const PILLARS: { name: string; art: string; change: string; adds: Record<string, New[]> }[] = [
  {
    name: 'Body', art: 'Thick Skin', change: 'Grows 15% bigger', adds: {
      Anatomy: [
        ['Great Heart', '+40% of base health', 'Stronger Heart'],
        ['Deep Lungs', '+30% of base stamina', 'More Efficient Lungs'],
        ['Heavy Plates', '+2 armor', 'Hard Shell'],
        ['Thick Hide', '+2 health (Flat)', 'Thick Skin'],
        ['Quick Mend', 'Mend every 3 seconds', 'Slow Mend'],
        ['Extra Molt', 'One more molt each run', 'Molts'],
      ],
      Instinct: [
        ['Body Slam', 'The first bite stuns prey', 'Clamp'],
        ['Hold Fast', 'Holds prey 2 seconds longer', 'Death Grip'],
        ['Thorns', 'Striking prey take 1 damage', 'Counter'],
        ['Rally', 'A kill restores 2 health', 'Blood Rush'],
      ],
      Swarm: [
        ['Brood Mother', 'New Dragonflies hatch bigger', 'Dragonfly'],
        ['Warm Nest', 'Eggs hatch 10 seconds sooner', 'Spare Egg'],
        ['Shield Wall', '+1 armor in a group of 3', 'Formation'],
        ['Big Pack', '5 Dragonflies bite one prey', 'Pack Hunt'],
      ],
      Appetite: [
        ['Big Appetite', 'Large prey pay +50% LB', 'Greed'],
        ['Fat Reserves', 'Keep 10% LB between runs', 'Golden Blood'],
        ['Slow Digest', 'Each kill restores 2 stamina', 'Refuel'],
      ],
      Wildlife: [
        ['Mud Bath', '-10% damage taken near water', 'Calm Water'],
        ['Hardy', '+10% of base health per area', 'Migration'],
        ['Thick Mist', 'Mist zones are 50% larger', 'Nectar Mist'],
      ],
    },
  },
  {
    name: 'Wings', art: 'Long Wings', change: 'Changes your wings', adds: {
      Anatomy: [
        ['Lace Wings', '+30% of base speed', 'Longer Wings'],
        ['Glide', '-15% stamina use in flight', 'Efficient Lungs'],
        ['Still Air', '+25% of base rest speed', 'Fast Recovery'],
        ['Shimmer', '8% chance to dodge', 'Evasion'],
        ['Light Frame', '+20 deg/s turning', 'Long Wings'],
      ],
      Instinct: [
        ['Swoop', 'Dart reaches 50% farther', 'Dart'],
        ['Barrel Roll', 'Dodges the strike after a Dart', 'Counter'],
        ['Hawk Eye', 'Auto Target sees 50% farther', 'Auto Target'],
        ['Updraft', 'Second Wind every 60 seconds', 'Second Wind'],
        ['Hover Strike', 'Hover bites inflict x2 damage', 'Ambush'],
      ],
      Swarm: [
        ['V Formation', '+10% speed behind the leader', 'Formation'],
        ['Escort', 'Dragonflies guard the hurt', 'Pack Hunt'],
        ['Signal Flash', 'Every Dragonfly sees the mark', 'Marked Prey'],
      ],
      Appetite: [
        ['Aerial Feast', 'Kills in flight pay +2 LB', 'Siphon'],
        ['Quick Meal', 'Eat 30% faster', 'Clean Kill'],
        ['Gold Sheen', '+3% of prey is golden', 'Golden Luck'],
      ],
      Wildlife: [
        ['Tailwind', '-10% stamina use over land', 'Long Wings'],
        ['Far Flight', '+10% speed for each area', 'Migration'],
        ['Ghost Wings', 'Ghost prey every 20 seconds', 'Ghost Prey'],
        ['Mist Dancer', 'Mist lasts 5 seconds longer', 'Nectar Mist Spray'],
      ],
    },
  },
  {
    name: 'Fangs', art: 'Sharp Jaws', change: 'Changes your fangs', adds: {
      Anatomy: [
        ['Serrated Jaws', '+60% of base damage', 'Sharper Jaws'],
        ['Hard Mandibles', '+2 damage (Flat)', 'Sharp Jaws'],
        ['Fast Jaws', '+20% attack speed', 'Frenzy'],
        ['Iron Bite', 'Bites ignore 1 armor', 'Hard Shell'],
      ],
      Instinct: [
        ['Venom', 'Bites poison for 3 seconds', 'Bleed'],
        ['Crush', '4th bite inflicts x3 damage', 'Sixth Sense'],
        ['Lockjaw', 'Held prey cannot break free', 'Death Grip'],
        ['Rend', '+10% Double Bite chance', 'Double Bite'],
        ['Tear', 'Wing Clip adds 1 more damage', 'Wing Clip'],
        ['Execute', 'Prey under 20% health die', 'Overkill'],
      ],
      Swarm: [
        ['Feeding Frenzy', '+10% damage for each biter', 'Pack Hunt'],
        ['Pack Fangs', 'Surround needs 3 Dragonflies', 'Surround'],
        ['Blood Mark', 'Marked prey bleed', 'Marked Prey'],
      ],
      Appetite: [
        ['Marrow', 'Killing bites pay +2 LB', 'Drain'],
        ['Blood Price', 'Bleeding prey pay x1.5 LB', 'Scavenger'],
        ['Trophy Fangs', 'Trophy counts from 5 kills', 'Trophy'],
        ['Glutton', 'Every 5th kill pays x2 LB', 'Second Helping'],
      ],
      Wildlife: [
        ['Apex', '+5% damage for each prey kind', 'First Blood'],
        ['Ghost Hunter', 'Ghost prey take x2 damage', 'Ghost Prey'],
        ['Territory', '+25% damage in the Marsh', 'Migration'],
      ],
    },
  },
]
