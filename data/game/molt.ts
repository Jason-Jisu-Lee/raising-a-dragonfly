import type { Stat } from '../dragonfly/stats'

export const MOLT = { gap: [10, 20], round: 12, max: 50, add: .1, every: 5, more: 1.1, stats: ['power', 'health'] as Stat[] }

export function gaps() {
  const [a, b] = MOLT.gap, half = Array.from({ length: MOLT.round / 2 }, () => a + Math.random() * (b - a)), all = [...half, ...half.map(v => a + b - v)]
  for (let i = all.length; i-- > 1;) {
    const j = Math.random() * (i + 1) | 0
    ;[all[i], all[j]] = [all[j], all[i]]
  }
  return all
}
