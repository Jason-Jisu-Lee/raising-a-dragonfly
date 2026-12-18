import { KNOCK as K } from '../../data/dragonfly/fight'

export function nudge(u: number, ang: number) {
  if (u <= 0) return [0, 0]
  const m = Math.round(Math.sin((1 - u / K.time) * Math.PI * 4) * 1.5)
  return [Math.round(-Math.sin(ang) * m), Math.round(Math.cos(ang) * m)]
}
