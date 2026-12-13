import { UI } from '../../data/look/palette'
import { panel } from '../../ui/parts/panel'
import { text } from '../../ui/text/text'
import { burst, CY, DEEP, LIT, PAY, rect, step, tip, type Look } from './kit'

const X = 4, W = 46, H = 19, Y = CY + 16 - H, LOOP = 72

export const shine: Look = {
  name: 'Shine sweep',
  says: 'Solid call-to-action button with a glint sweeping across, as on mobile shop and claim buttons',
  at: rect(X, Y, W, H),
  draw(g, f) {
    const y = Y + +f.down, fill = f.down ? DEEP : f.hot ? UI.gold : UI.rare, at = step(f.t, 30) % LOOP * 2 - 12
    panel(g, X, y, W, H, f.hot ? '#e3c88a' : LIT, fill)
    g.fillStyle = 'rgba(255,255,255,.75)'
    for (let j = 2; j < H - 2; j++) {
      const x = at + (H - j) / 2 | 0
      for (let i = Math.max(x, 3); i < Math.min(x + 3, W - 3); i++) g.fillRect(X + i, y + j, 1, 1)
    }
    text(g, 'Evolve', X + W / 2, y + 13, UI.panel, 'c')
    burst(g, f, 0, [X, Y, W, H])
    tip(g, f, Y - 2, [PAY])
  },
}
