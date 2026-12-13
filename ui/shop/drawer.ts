import type { Ctx } from '../../core/screen/canvas'
import { UI } from '../../data/look/palette'
import { icon } from '../parts/icons'
import { box, panel } from '../parts/panel'
import { DX, LOW, Y } from './plan'
import { fits, row, TALL, type Look } from './row'
import type { Zones } from './zones'

export const PITCH = TALL + 2, IN = 4
const MOST = LOW - Y - IN * 2, LOCK = 15, STEP = LOCK + 2

export function drawer(g: Ctx, z: Zones, looks: [string, Look, number][], locks: number[], top: number) {
  const fit = Math.max(STEP * 2, ...looks.map(([, k]) => fits(k))), lines = Math.ceil(locks.length / Math.max(1, (fit + 2) / STEP | 0)), per = Math.ceil(locks.length / lines)
  const full = looks.length * PITCH - 2 + lines * STEP, h = Math.min(MOST, Math.max(TALL, full)), w = full > h ? fit + 4 : fit, dw = w + IN * 2, x = DX - dw + IN, y = Y + IN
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
    z.add(id, x, ry, fit, TALL, y, y + h)
    row(g, k, x + jig, ry, fit)
  })
  locks.forEach((jig, i) => {
    const lx = x + i % per * STEP, ly = y + looks.length * PITCH - top + (i / per | 0) * STEP
    z.add('lock:' + i, lx, ly, LOCK, LOCK, y, y + h)
    box(g, lx + jig, ly, LOCK, LOCK, UI.line, UI.panel)
    icon(g, 'lock', lx + jig + 4, ly + 4, UI.faint)
  })
  g.restore()
  if (full > h) {
    const thumb = Math.max(8, Math.round(h * h / full))
    g.fillStyle = UI.line
    g.fillRect(x + w - 2, y, 2, h)
    g.fillStyle = UI.dim
    g.fillRect(x + w - 2, y + Math.round(top / (full - h) * (h - thumb)), 2, thumb)
  }
  return [top, h, full, dw]
}
