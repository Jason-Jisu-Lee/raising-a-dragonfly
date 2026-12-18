import { save } from '../../core/save/save'
import { blend } from '../../core/screen/canvas'
import { RARE, type Rare } from '../../data/game/rare'

const tints = new Map<string, string>()

export const size = (p: { rare?: Rare }) => p.rare?.size ?? 1
export const tint = (col: string, r: Rare) => tints.get(col + r.ink) ?? tints.set(col + r.ink, blend(col, r.ink, RARE.tint)).get(col + r.ink)!

export function tally() {
  const n = save.luck
  RARE.kinds.forEach((_, i) => n[i] = (n[i] ?? 0) + 1)
  for (let i = n.length; i--;) if (Math.random() < RARE.kinds[i].c * n[i]) return i
  return -1
}
