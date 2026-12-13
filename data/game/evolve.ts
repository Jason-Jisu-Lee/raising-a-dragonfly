import type { Page } from '../../ui/parts/story'

export const EVOLVE = { cost: 25000, per: 30, gone: .6, fade: 5, page: 4, words: [['And thus the dragonflies vanished'], ['Yet from the ashes rose a new generation', 1.2, 'With new powers']] as Page[] }
export const ep = (earned: number) => Math.floor(Math.sqrt(earned) / EVOLVE.per)
