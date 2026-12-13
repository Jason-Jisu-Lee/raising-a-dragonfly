import { UI } from '../../data/look/palette'
import { marks } from '../../ui/parts/marks'
import type { Way } from './kit'

export const now: Way = {
  name: 'Now',
  line: 'Red corner brackets on hover and on the marked prey alike; the name tag carries the A key',
  over: (g, s) => marks(g, s.x, s.y, s.r, UI.foe),
}
