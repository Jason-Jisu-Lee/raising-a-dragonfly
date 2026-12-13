import { UI } from '../../data/look/palette'
import { panel } from '../../ui/parts/panel'
import { burst, CX, CY, DEEP, rect, step, tip, type Look } from './kit'

const W = 23, H = 44, X = CX - 11, Y = CY + 16 - H, TURN = 18

export const helix: Look = {
  name: 'Helix',
  says: 'A turning double helix in a capsule, the lineage mark of evolution games like Spore',
  at: rect(X, Y, W, H),
  draw(g, f) {
    const y = Y + +f.down, roll = step(f.t, f.hot ? 20 : 10)
    panel(g, X, y, W, H, f.hot ? UI.gold : UI.rare, UI.panel)
    for (let j = 5; j < H - 5; j++) {
      const p = (j + roll) / TURN * Math.PI * 2, a = Math.round(Math.sin(p) * 6), near = Math.cos(p) > 0
      if ((j + roll) % 4 === 0 && Math.abs(a) > 1) g.fillStyle = UI.faint, g.fillRect(CX - Math.abs(a) + 1, y + j, Math.abs(a) * 2 - 1, 1)
      const back = near ? -1 : 1, front = -back
      g.fillStyle = DEEP
      g.fillRect(CX + back * a, y + j, 2, 1)
      g.fillStyle = f.hot ? UI.gold : UI.rare
      g.fillRect(CX + front * a, y + j, 2, 1)
    }
    burst(g, f, 0, [X, Y, W, H])
    tip(g, f, Y - 2)
  },
}
