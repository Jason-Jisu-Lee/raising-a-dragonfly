import { UI } from '../../../data/look/palette'
import { picker, type Item } from '../../parts/menu'
import { text, width } from '../../text/text'
import { EDGE, wide } from './ink'

const K = 2, PITCH = 28

export function big(items: Item[]) {
  return {
    get w() {
      return wide(items) * K + K + 2
    },
    h: items.length * PITCH,
    ...picker(items, () => items.map((_, i) => [0, i * PITCH, 999, PITCH]), (g, sel) => items.forEach((it, i) => {
      const x = wide(items) * K + 2, y = i * PITCH + 16, n = width(it.label) * K
      text(g, it.label, x + K, y + K, EDGE, 'r', undefined, K)
      text(g, it.label, x, y, UI.text, 'r', undefined, K)
      if (i !== sel) return
      g.fillStyle = EDGE
      g.fillRect(x - n + K, y + 6 + K, n, K)
      g.fillStyle = UI.gold
      g.fillRect(x - n, y + 6, n, K)
    })),
  }
}
