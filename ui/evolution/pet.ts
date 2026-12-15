import { FLY } from '../../data/dragonfly/flight'
import { H, W } from '../../data/look/screen'
import { flight } from '../../world/dragonfly/flight'

export function pet() {
  const f = flight(W / 2, H / 2), cam = { x: f.x, y: f.y - FLY.height * .7 }
  return (dt: number, t: number) => (f.step(dt, t), { f, cam })
}
