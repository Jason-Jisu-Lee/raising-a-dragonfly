import { UI } from '../../data/look/palette'
import { picker, type Item } from '../parts/menu'
import { text, width } from '../text/text'

const K = 2, PITCH = 28, EDGE = '#0b1716'

export function choices(items: Item[]) {
  const wide = () => Math.max(...items.map(it => width(it.label))) * K + K + 2
  return {
    get w() {
      return wide()
    },
    h: items.length * PITCH,
    top: 2,
    ...picker(items, () => items.map((_, i) => [0, i * PITCH, wide(), PITCH]), (g, sel) => items.forEach((it, i) => {
      const x = (wide() - K) / 2, y = i * PITCH + 16, n = width(it.label) * K, l = Math.round(x - n / 2)
      text(g, it.label, x + K, y + K, EDGE, 'c', undefined, K)
      text(g, it.label, x, y, UI.text, 'c', undefined, K)
      if (i !== sel) return
      g.fillStyle = EDGE
      g.fillRect(l + K, y + 6 + K, n, K)
      g.fillStyle = UI.gold
      g.fillRect(l, y + 6, n, K)
    })),
  }
}
