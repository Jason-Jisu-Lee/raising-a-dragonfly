import type { Ctx } from '../../core/screen/canvas'
import { LIFE as L } from '../../data/game/hints'
import { UI } from '../../data/look/palette'
import { orb } from '../parts/icons'

const S = { t: -1, x: 0, y: 0, pay: 0 }

export const teach = (x: number, y: number, pay: number) => Object.assign(S, { t: 0, x, y, pay })
export const quiet = () => S.t < 0
export const telling = () => S.t >= L.fly
export const owing = () => S.t >= 0 && S.t < L.fly ? S.pay : 0
export const flash = () => S.t >= L.fly && S.t < L.fly + L.flash

export function age(dt: number) {
  if (S.t >= 0 && (S.t += dt) > L.hold) S.t = -1
}

export function life(g: Ctx) {
  const u = S.t, k = Math.min(1, u / L.fly), e = k * k * (3 - 2 * k)
  if (u >= 0 && k < 1) orb(g, Math.round(S.x + (16 - S.x) * e), Math.round(S.y + (14 - S.y) * e - Math.sin(e * Math.PI) * L.arc), '', UI.panel)
}
