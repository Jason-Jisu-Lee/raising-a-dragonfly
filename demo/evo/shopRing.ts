import type { Ctx } from '../../core/screen/canvas'
import { UI } from '../../data/look/palette'
import { crest } from './shopCrest'
import { GEN } from './shopData'
import { fly, shape } from './shopFly'
import { ICONS } from './shopIcons'
import { row, zone, type State } from './shopKit'
import { WIDES } from './looks'
import { link } from './shopLink'
import { unlocks } from './shopUnlocks'
import { WAYS, X } from './shopWays'

const LX = 24, LY = 60, LW = 212, LH = 286, PITCH = 34
export const FULL = GEN.length * PITCH - (PITCH - 30)
export const inList = (x: number, y: number) => x >= LX && x < LX + LW + 6 && y >= LY && y < LY + LH

export function ring(g: Ctx, s: State, hot: string, t: number) {
  const [k, v] = hot.split(':'), see = k === 'pillar' ? +v : -1
  const own = (p: number) => s.open.includes(p), on = (p: number) => own(p) || see === p
  fly(g, shape(X, 180, on(0), t), { body: on(0), wings: on(1) ? WIDES[s.wide] : 0, fangs: on(2) }, t, () => WAYS.forEach(({ way, path }, p) => link(g, way, path, see === p ? UI.gold : own(p) ? UI.rare : UI.faint, on(p), t)))
  WAYS.forEach(({ at: [x, y], up }, p) => crest(g, p, x, y, own(p), see === p, up, ICONS[p][s.icon[p]]))
  if (see >= 0) return unlocks(g, see, own(see), s.ep)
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
