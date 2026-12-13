import { DART } from '../../data/dragonfly/fight'
import { cut } from '../../world/hunt/cut'

const END = 5, WIDE = 16, CLOSE = 8

export function squeeze(r: number, far: number) {
  const top = DART.far * cut(), end = Math.max(END, r - 3)
  return far > top ? r : Math.round(end + (Math.max(WIDE, end + CLOSE) - end) * Math.max(0, far - DART.near) / (top - DART.near))
}
