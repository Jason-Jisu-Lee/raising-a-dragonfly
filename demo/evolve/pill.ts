import { UI } from '../../data/look/palette'
import { gem } from '../../ui/parts/icons'
import { panel } from '../../ui/parts/panel'
import { text, width } from '../../ui/text/text'
import { burst, CY, PAY, rect, step, type Look } from './kit'

const X = 4, W = 46, Y = CY - 15, H = 31, MIDX = X + W / 2 | 0

export const pill: Look = {
  name: 'Labeled payout',
  says: 'Prestige button with its payout, as in AdVenture Capitalist and Cookie Clicker',
  at: rect(X, Y, W, H),
  draw(g, f) {
    const y = Y + +f.down, ink = f.hot ? UI.gold : UI.rare, w = width(PAY) + 7, x = MIDX - (w >> 1)
    panel(g, X, y, W, H, ink, UI.panel)
    text(g, 'Evolve', MIDX, y + 13, ink, 'c')
    gem(g, x + 2, y + 21, UI.rare)
    if (step(f.t, 2.5) % 4 === 0) g.fillStyle = '#fff', g.fillRect(x + 2, y + 20, 1, 1)
    text(g, PAY, x + 7, y + 25, UI.text)
    burst(g, f, 0, [X, Y, W, H])
  },
}
