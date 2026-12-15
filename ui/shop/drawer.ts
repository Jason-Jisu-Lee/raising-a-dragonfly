import type { Ctx } from '../../core/screen/canvas'
import { LOOK } from '../../data/game/demo'
import { UI } from '../../data/look/palette'
import { icon } from '../parts/icons'
import { caps } from '../parts/more/caps'
import { chevrons } from '../parts/more/chevrons'
import { count } from '../parts/more/count'
import { fade } from '../parts/more/fade'
import { throb } from '../parts/more/throb'
import { box, panel } from '../parts/panel'
import { DX, LOW, Y } from './plan'
import { fits, row, TALL, WIDE, type Look } from './row'
import type { Zones } from './zones'

export const GAP = 3, PITCH = TALL + GAP, IN = 4
const MOST = LOW - Y - IN * 2, MORE = [chevrons, fade, count, caps, throb]

export function drawer(g: Ctx, z: Zones, looks: [string, Look, number][], locks: number[], top: number) {
  const wide = looks.length ? Math.max(...looks.map(([, k]) => fits(k))) : WIDE, full = (looks.length + locks.length) * PITCH - GAP
  const h = Math.min(MOST, Math.max(TALL, full)), w = full > h ? wide + 4 : wide, dw = w + IN * 2, x = DX - dw + IN, y = Y + IN
  top = Math.max(0, Math.min(top, full - h))
  z.add('list', DX - dw, Y, dw, h + IN * 2)
  panel(g, DX - dw, Y, dw, h + IN * 2, UI.border, UI.night)
  g.save()
  g.beginPath()
  g.rect(x, y, w, h)
  g.clip()
  looks.forEach(([id, k, jig], i) => {
    const ry = y + i * PITCH - top
    if (ry + TALL <= y || ry >= y + h) return
    z.add(id, x, ry, wide, TALL, y, y + h)
    row(g, k, x + jig, ry, wide)
  })
  locks.forEach((jig, i) => {
    const ly = y + (looks.length + i) * PITCH - top
    if (ly + TALL <= y || ly >= y + h) return
    z.add('lock:' + i, x, ly, wide, TALL, y, y + h)
    box(g, x + jig, ly, wide, TALL, UI.line, UI.panel)
    icon(g, 'lock', x + jig + (wide - 7 >> 1), ly + 10, UI.faint)
  })
  g.restore()
  if (full > h) {
    const thumb = Math.max(8, Math.round(h * h / full))
    g.fillStyle = UI.line
    g.fillRect(x + w - 2, y, 2, h)
    g.fillStyle = UI.dim
    g.fillRect(x + w - 2, y + Math.round(top / (full - h) * (h - thumb)), 2, thumb)
    MORE[LOOK.more - 1]?.(g, x, y, w, h, top, full, PITCH)
  }
  return [top, h, full, dw]
}
