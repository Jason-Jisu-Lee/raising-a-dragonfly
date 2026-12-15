import { num } from '../../core/math/num'
import { level, own } from '../../core/save/save'
import { AMBUSH } from '../../data/dragonfly/fight'
import { levels } from '../../data/lair/upgrades'

const LIVE: Record<string, () => number> = { cone: () => AMBUSH.cone * (1 + own('eyes')) }

export function fill(name: string, text: string, next = true) {
  const n = level(name), max = levels(name)
  return text.replace(/<(\w+)>/g, (_, k: string) => num(LIVE[k]())).replace(/\[(?:([\d.]+)\+)?([\d.]+)([^\]]*)\]/g, (_, base = '0', v: string, unit: string) => num(+base + +v * Math.max(1, n)) + unit + (next && n && n < max ? ` (+${num(+v)}${unit})` : ''))
}
