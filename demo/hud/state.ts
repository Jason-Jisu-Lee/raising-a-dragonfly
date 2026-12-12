import { adopt, save, strain } from '../../core/save/save'

for (const k in strain) delete strain[k as keyof typeof strain]
adopt({
  started: true, fed: true, told: true, tired: true, quest: 12, blood: 2400, got: 3, most: 3,
  caught: { fruitfly: 60, moth: 24, mayfly: 15, ladybug: 8 },
  levels: { 'Sharp Jaws': 6, 'Sharper Jaws': 1, 'Strong Heart': 2, 'Long Wings': 4, 'Efficient Lungs': 5, Dart: 1, Clamp: 1, Ambush: 1, 'Auto Target': 1, 'Auto Dart': 1, 'Quick Target': 1, 'Wing Clip': 1, Refuel: 1, Dragonfly: 2, 'Marked Prey': 1, Siphon: 2, 'Nectar Mist': 1, Greed: 1 },
})
Object.assign(save, { keep: true, all: false, cheap: false })
