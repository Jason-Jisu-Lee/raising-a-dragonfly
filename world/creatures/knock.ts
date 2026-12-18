import { KNOCK as K } from '../../data/dragonfly/fight'

export function nudge(u: number, ang: number, t: number) {
  if (!K.look || u <= 0) return [0, 0]
  const f = Math.floor(t * 30), m = Math.round(Math.sin((1 - u / K.time) * Math.PI * 4) * 1.5)
  return K.look === 1 ? [(f * 7 + 3) % 3 - 1, (f * 5 + 1) % 3 - 1] : [Math.round(-Math.sin(ang) * m), Math.round(Math.cos(ang) * m)]
}
