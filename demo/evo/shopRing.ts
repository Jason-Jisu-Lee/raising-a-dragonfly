import type { Ctx } from '../../core/screen/canvas'
import { UI } from '../../data/look/palette'
import { pillar, SIZES } from './shopCards'
import { GEN } from './shopData'
import { fly, shape } from './shopFly'
import { row, zone, type State } from './shopKit'
import { unlocks } from './shopUnlocks'

const X = 434, Y = 180, MY = 158, RX = 512, TOP = 96, LOW = 254
const LX = 24, LY = 60, LW = 212, LH = 286, PITCH = 34
export const FULL = GEN.length * PITCH - (PITCH - 30)
export const inList = (x: number, y: number) => x >= LX && x < LX + LW + 6 && y >= LY && y < LY + LH

export function ring(g: Ctx, s: State, hot: string, t: number) {
  const [k, v] = hot.split(':'), see = k === 'pillar' ? +v : -1, [w, h] = SIZES[s.style]
  const on = (p: number) => s.open.includes(p) || see === p, ink = (p: number) => see === p ? UI.gold : s.open.includes(p) ? UI.rare : UI.line
  const f = shape(X, Y, on(0), t), [wx, wy] = f.wing, [, fy] = f.fang, spots = [[X - w / 2, LOW], [RX, MY - h / 2], [X - w / 2, TOP - h]]
  g.fillStyle = ink(2)
  g.fillRect(X, TOP, 1, fy - TOP)
  g.fillStyle = ink(1)
  g.fillRect(wx, wy, RX - wx, 1)
  g.fillStyle = ink(0)
  g.fillRect(X, f.tail, 1, LOW - f.tail)
  fly(g, f, { body: on(0), wings: on(1), fangs: on(2) }, t)
  spots.forEach(([x, y], p) => pillar(g, s.style, p, Math.round(x), Math.round(y), s.open.includes(p), see === p, t))
  if (see >= 0) return unlocks(g, see, s.open.includes(see), s.ep)
  list(g, s, hot)
}

function list(g: Ctx, s: State, hot: string) {
  g.save()
  g.beginPath()
  g.rect(LX, LY, LW + 6, LH)
  g.clip()
  GEN.forEach((u, i) => row(g, s, u, LX, LY - s.top + i * PITCH, LW, hot))
  g.restore()
  zone('', LX, LY - 60, LW, 60)
  zone('', LX, LY + LH, LW, 60)
  const thumb = Math.round(LH * LH / FULL), at = Math.round(s.top / (FULL - LH) * (LH - thumb))
  g.fillStyle = UI.line
  g.fillRect(LX + LW + 3, LY, 2, LH)
  g.fillStyle = UI.dim
  g.fillRect(LX + LW + 3, LY + at, 2, thumb)
}
