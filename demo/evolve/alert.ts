import { UI } from '../../data/look/palette'
import { box } from '../../ui/parts/panel'
import { art, burst, CHEV, CX, CY, rect, solid, step, tip, type Look } from './kit'

const S = 32, X = CX - 16, Y = CY - 16, BANG = ['#', '#', '#', '.', '#']

export const alert: Look = {
  name: 'Alert badge',
  says: 'Icon button with a red notification badge, as on mobile game menus',
  at: rect(X, Y, S, S),
  draw(g, f) {
    const y = Y + +f.down, ink = f.hot ? UI.gold : UI.rare, hop = step(f.t, 6) % 12 === 1 ? 2 : step(f.t, 6) % 12 === 2 ? 1 : 0
    box(g, X, y, S, S, ink, UI.panel)
    box(g, X + 1, y + 1, S - 2, S - 2, UI.panel, UI.panel)
    for (const dy of [5, 12, 19]) art(g, CHEV, { '#': ink }, CX - 5, y + dy)
    solid(g, X + S - 3, Y + 2 - hop, 5, UI.panel)
    solid(g, X + S - 3, Y + 2 - hop, 4, UI.foe)
    art(g, BANG, { '#': '#fff' }, X + S - 3, Y - hop)
    burst(g, f, 0, [X, Y, S, S])
    tip(g, f, Y - 6)
  },
}
