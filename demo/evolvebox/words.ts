import { short } from '../../core/math/num'
import { ep } from '../../data/game/evolve'

const SAMPLES = [[250000, 62000], [1200000, 410000]]

export const sample = { n: 0 }
export const facts = () => {
  const [earned, held] = SAMPLES[sample.n]
  return { earned: short(earned), held: short(held), heldN: held, earnedN: earned, ep: ep(earned) }
}
export type Facts = ReturnType<typeof facts>

export const TITLE = 'Evolve now?', GO = 'Evolve', HOLD = 'Hold to Evolve', NO = 'Cancel', LOSING = 'You will lose', GAINING = 'You gain', KEEPING = 'You keep'
export const lose = (f: Facts) => [`Your ${f.held} lifeblood`, 'All Lair upgrades', 'All prey cards but the first', 'Extra Dragonflies']
export const KEEP = ['Objectives', 'Evolution Points', 'Evolution upgrades']
export const gain = (f: Facts) => `+${f.ep} Evolution Points`
export const earned = (f: Facts) => `Lifeblood earned: ${f.earned}`
export const from = (f: Facts) => `from ${f.earned} lifeblood earned`
export const RESETS = 'Resets lifeblood, Lair, prey and Dragonflies'
export const LOSE_MARKS = ['orb', 'jaws', 'prey', 'fly'] as const, KEEP_MARKS = ['tick', 'gem', 'crest'] as const
