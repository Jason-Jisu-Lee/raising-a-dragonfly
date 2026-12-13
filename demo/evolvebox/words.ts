import { short } from '../../core/math/num'
import { ep } from '../../data/game/evolve'

const SAMPLES = [[250000, 62000], [1200000, 410000]]

export const sample = { n: 0 }
export const facts = () => {
  const [earned, held] = SAMPLES[sample.n]
  return { earned: short(earned), held: short(held), heldN: held, earnedN: earned, ep: ep(earned) }
}
export type Facts = ReturnType<typeof facts>

export const TITLE = 'Evolve now?', GO = 'Evolve', NO = 'Cancel', RESETTING = 'Resetting'
export const resets = (f: Facts) => [`${f.held} lifeblood`, 'All Lair upgrades', 'Dragonflies']
export const MARKS = ['orb', 'jaws', 'fly'] as const
