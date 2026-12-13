import { ctx, mk } from '../../core/screen/canvas'
import { UI } from '../../data/look/palette'
import { drawPrey } from '../../world/creatures/draw'
import { held, type Way } from './kit'

const S = 64, BOB = .4, GAP = 2, V = [[0, 0], [1, 1], [2, 2], [3, 1], [4, 0], [1, 0], [2, 1], [3, 0]], NEAR = [[1, 0], [-1, 0], [0, 1], [0, -1]], FAR = [...NEAR, [2, 0], [-2, 0], [0, 2], [0, -2], [1, 1], [1, -1], [-1, 1], [-1, -1]]
const sprite = ctx(mk(S, S)), edge = ctx(mk(S, S))

function rim(dirs: number[][], col: string) {
  edge.clearRect(0, 0, S, S)
  for (const [a, b] of dirs) edge.drawImage(sprite.canvas, a, b)
  edge.globalCompositeOperation = 'source-in'
  edge.fillStyle = col
  edge.fillRect(0, 0, S, S)
  edge.globalCompositeOperation = 'source-over'
  return edge.canvas
}

export const outline: Way = {
  name: 'Outline',
  line: 'A 1 px white outline hugs the prey on hover; marked adds a red outline around it and a bobbing chevron above',
  body(g, s) {
    const ox = s.x - S / 2, oy = s.y - S / 2
    sprite.setTransform(1, 0, 0, 1, 0, 0)
    sprite.clearRect(0, 0, S, S)
    sprite.setTransform(1, 0, 0, 1, -ox, -oy)
    drawPrey(sprite, s.p, s.t)
    if (s.mark) g.drawImage(rim(FAR, UI.foe), ox, oy)
    g.drawImage(rim(NEAR, UI.text), ox, oy)
    g.drawImage(sprite.canvas, ox, oy)
  },
  over(g, s) {
    if (!s.mark) return
    const y = s.y - s.r - GAP - held(s.t, BOB, 2)
    g.fillStyle = UI.panel
    for (const [i, j] of V) g.fillRect(s.x - 3 + i, y - 1 + j, 3, 3)
    g.fillStyle = UI.foe
    for (const [i, j] of V) g.fillRect(s.x - 2 + i, y + j, 1, 1)
  },
}
