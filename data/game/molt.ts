import { shuffle } from '../../core/math/shuffle'
import type { Stat } from '../dragonfly/stats'

export const MOLT = { gap: [10, 20], round: 30, max: 50, add: .1, every: 5, more: 1.1, stats: ['power', 'health'] as Stat[] }

export function gaps() {
  const [a, b] = MOLT.gap, half = Array.from({ length: MOLT.round / 2 }, () => a + Math.random() * (b - a))
  return shuffle([...half, ...half.map(v => a + b - v)])
}
