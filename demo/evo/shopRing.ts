import type { Ctx } from '../../core/screen/canvas'
import { UI } from '../../data/look/palette'
import { text } from '../../ui/text/text'
import { wrap } from '../../ui/text/wrap'
import { GROUPS, MORE } from './shopData'
import { fly, shape } from './shopFly'
import { card, CH, row, zone, type State } from './shopKit'
import { unlocks } from './shopUnlocks'

const X = 434, Y = 180, CW = 84, MY = 158, RX = 512, SPOT = [[X - CW / 2, 254], [RX, MY - CH / 2], [X - CW / 2, 96 - CH]]
const LX = 24, LY = 60, LW = 212, LH = 286, PITCH = 34, GAP = 9
export const FULL = GROUPS.reduce((h, list) => h + list.length * PITCH, 0) + (GROUPS.length - 1) * GAP - (PITCH - 30)
export const inList = (x: number, y: number) => x >= LX && x < LX + LW + 6 && y >= LY && y < LY + LH

export function ring(g: Ctx, s: State, hot: string, t: number) {
  const [k, v] = hot.split(':'), see = /^(pick|page|later)$/.test(k) ? +v : -1
  const on = (p: number) => s.open.includes(p) || see === p, ink = (p: number) => s.open.includes(p) ? UI.rare : see === p ? UI.gold : UI.line
  const f = shape(X, Y, on(0), t), [wx, wy] = f.wing, [, fy] = f.fang
  g.fillStyle = ink(2)
  g.fillRect(X, 96, 1, fy - 96)
  g.fillStyle = ink(1)
  g.fillRect(wx, wy, RX - wx, 1)
  g.fillStyle = ink(0)
  g.fillRect(X, f.tail, 1, 254 - f.tail)
  fly(g, f, { body: on(0), wings: on(1), fangs: on(2) }, t)
  ;[0, 1, 2].forEach(p => card(g, s, p, SPOT[p][0], SPOT[p][1], CW, hot))
  if (see >= 0) return unlocks(g, see)
  list(g, s, hot)
  if (s.open.length) return
  text(g, 'Pick one', 307, MY - 2, UI.rare, 'c', undefined, 2)
  wrap(MORE, 112).forEach((l, i) => text(g, l, 307, MY + 14 + i * 11, UI.dim, 'c'))
}

function list(g: Ctx, s: State, hot: string) {
  let y = LY - s.top
  g.save()
  g.beginPath()
  g.rect(LX, LY, LW + 6, LH)
  g.clip()
  GROUPS.forEach((group, i) => {
    if (i) {
      g.globalAlpha = .5
      g.fillStyle = '#000'
      g.fillRect(LX, y - (PITCH - 30) + Math.floor((GAP + PITCH - 30) / 2) - 1, LW, 1)
      g.globalAlpha = 1
      y += GAP
    }
    group.forEach(u => (row(g, s, u, LX, y, LW, hot), y += PITCH))
  })
  g.restore()
  zone('', LX, LY - 60, LW, 60)
  zone('', LX, LY + LH, LW, 60)
  const thumb = Math.round(LH * LH / FULL), at = Math.round(s.top / (FULL - LH) * (LH - thumb))
  g.fillStyle = UI.line
  g.fillRect(LX + LW + 3, LY, 2, LH)
  g.fillStyle = UI.dim
  g.fillRect(LX + LW + 3, LY + at, 2, thumb)
}
