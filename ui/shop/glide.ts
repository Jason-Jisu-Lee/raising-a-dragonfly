import { clamp } from '../../core/math/clamp'
import { now } from './plan'

const RUSH = 160

export function glide(step: number) {
  let way = 0, tick = 0, slip = 0
  return (hot: string, top: number, room: number) => {
    const on = /^more/.test(hot), t = now()
    if (on) way = +hot.slice(5)
    slip = slip % 1 + Math.min(.05, t - tick) * RUSH
    tick = t
    for (let i = slip | 0; i && way; i--) {
      if (on || top % step && top < room) top = clamp(top + way, 0, room)
      else way = 0
    }
    return top
  }
}
