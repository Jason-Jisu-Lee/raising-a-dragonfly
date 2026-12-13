import { TAB, UI } from '../../data/look/palette'
import { dot } from '../../ui/parts/dot'
import { AH, AW } from './data'
import { end, END, face, fade, type Layout } from './kit'
import { grid } from './stack'

const CH = Math.max(17, AH + 4), CW = 3 + AW + 4 + END + 3

export const chips: Layout = {
  name: 'Two columns',
  says: 'icon and price, two to a line, level line along the bottom (Melvor Idle shop)',
  draw: (g, f) => grid(g, 2, CW, CH, 1, f, (s, x, y, st) => {
    face(g, x, y, CW, CH, st)
    g.globalAlpha = fade(s)
    s.art(g, x + 3 + (AW >> 1), y + (CH >> 1) - 1)
    g.globalAlpha = 1
    if (s.of > 1) {
      g.fillStyle = UI.line
      g.fillRect(x + 2, y + CH - 3, CW - 4, 2)
      g.fillStyle = s.done ? UI.accent : TAB.Anatomy
      g.fillRect(x + 2, y + CH - 3, Math.round((CW - 4) * s.lv / s.of), 2)
    }
    end(g, s, x + CW - 4, y + (CH >> 1) + 3, st > 0)
    if (s.fresh) dot(g, x + 13, y + 1)
  }),
}
