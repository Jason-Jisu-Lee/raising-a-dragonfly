import { ctx, type Ctx } from '../core/screen/canvas'
import { H, W } from '../data/look/screen'
import { UI } from '../data/look/palette'
import { text } from '../ui/text/text'
import { FANGS } from './fangs/arts'
import { ICONS, icon } from './evo/shopIcons'

const c = document.querySelector('canvas')!, g = ctx(c), R = 35, ZOOM = 4
c.width = W
c.height = H

function diamond(cx: number, cy: number) {
  ;[UI.rare, UI.night, UI.rare, UI.panel].forEach((col, i) => {
    const r = R - [0, 2, 4, 5][i]
    g.fillStyle = col
    for (let j = 0; j < r; j++) g.fillRect(cx - r + j, cy + j, 2 * (r - j), 1), g.fillRect(cx - r + j, cy - 1 - j, 2 * (r - j), 1)
  })
}

function art(to: Ctx, [rows, ink]: [string[], string[]], x: number, y: number, k: number) {
  rows.forEach((row, j) => [...row].forEach((ch, i) => {
    const n = ch.charCodeAt(0) - 65
    if (n < 0 || n >= ink.length) return
    to.fillStyle = ink[n]
    to.fillRect(x + i * k, y + j * k, k, k)
  }))
}

g.fillStyle = UI.night
g.fillRect(0, 0, W, H)
;[['Body', ICONS[0]], ['Wings', ICONS[1]]].forEach(([name, a], i) => {
  const cx = 52, cy = 90 + i * 150
  diamond(cx, cy)
  icon(g, a as string[], cx, cy)
  text(g, name as string, cx, cy + R + 12, UI.dim, 'c')
})
FANGS.forEach((f, i) => {
  const cx = 190 + i * 160, cy = 70
  text(g, `${i + 1}`, cx, 24, UI.gold, 'c', undefined, 2)
  diamond(cx, cy)
  art(g, f, cx - 16, cy - 16, 1)
  g.fillStyle = UI.panel
  g.fillRect(cx - 66, 140, 132, 132)
  art(g, f, cx - 64, 142, ZOOM)
  text(g, 'Game size above, 4x below', cx, 290, UI.dim, 'c')
})
