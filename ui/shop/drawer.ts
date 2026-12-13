import type { Ctx } from '../../core/screen/canvas'
import { UI } from '../../data/look/palette'
import { icon } from '../parts/icons'
import { box, panel } from '../parts/panel'
import { DW, DX, LOW, Y } from './plan'
import { row, TALL, type Look } from './row'
import type { Zones } from './zones'

export const PITCH = TALL + 2, IN = 5
const MOST = LOW - Y - IN * 2, LOCK = 17

export function drawer(g: Ctx, z: Zones, looks: [string, Look, number][], locks: number[], top: number) {
  const full = looks.length * PITCH - 2 + (locks.length ? LOCK + 2 : 0), h = Math.min(MOST, Math.max(TALL, full)), x = DX + IN, y = Y + IN, w = DW - IN * 2, rw = full > h ? w - 5 : w
  top = Math.max(0, Math.min(top, full - h))
  z.add('list', DX, Y, DW, h + IN * 2)
  panel(g, DX, Y, DW, h + IN * 2, UI.border, UI.panel)
  g.save()
  g.beginPath()
  g.rect(x, y, w, h)
  g.clip()
  looks.forEach(([id, k, jig], i) => {
    const ry = y + i * PITCH - top
    if (ry + TALL <= y || ry >= y + h) return
    z.add(id, x, ry, rw, TALL, y, y + h)
    row(g, k, x + jig, ry, rw)
  })
  locks.forEach((jig, i) => {
    const lx = x + i * (LOCK + 2), ly = y + looks.length * PITCH - top
    z.add('lock:' + i, lx, ly, LOCK, LOCK, y, y + h)
    box(g, lx + jig, ly, LOCK, LOCK, UI.line, UI.panel)
    icon(g, 'lock', lx + jig + 5, ly + 5, UI.faint)
  })
  g.restore()
  if (full > h) {
    const thumb = Math.max(8, Math.round(h * h / full))
    g.fillStyle = UI.line
    g.fillRect(x + w - 2, y, 2, h)
    g.fillStyle = UI.dim
    g.fillRect(x + w - 2, y + Math.round(top / (full - h) * (h - thumb)), 2, thumb)
  }
  return [top, h, full]
}
