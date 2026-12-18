import { PREY, type Kind } from '../../data/enemies/enemies'
import type { Rare } from '../../data/game/rare'
import { H, W } from '../../data/look/screen'
import { place } from '../place/place'

export type Prey = { kind: Kind; x: number; y: number; h: number; ang: number; hp: number; mend: number; calm: number; fights: boolean; struck: boolean; wings: boolean; gold: boolean; flash: number; seed: number; age: number; gx: number; gy: number; wait: number; fear: number; tired: number; free: number; bleed: number; vx: number; vy: number; stray?: boolean; pass?: boolean; mist?: boolean; swing?: number; side?: number; rise?: number; spent?: boolean; ghost?: { left: number }; rare?: Rare; pin?: number; knock?: number; kick?: number }

const R = Math.random

export function errand(p: Prey) {
  const k = PREY[p.kind], zone = p.stray ? 'cross' : k.zone, r = k.land ? 2 : zone === 'swarm' ? 0 : 13, { swarms, flowers, sites, rafts, wet } = place()
  if (zone === 'water' && !(k.land && rafts.length)) do [p.gx, p.gy] = [20 + R() * (W - 40), 30 + R() * (H - 50)]; while (!wet(p.gx, p.gy, 8))
  else if (zone === 'cross') [p.gx, p.gy] = [40 + R() * (W - 80), 50 + R() * (H - 80)]
  else if (zone === 'land') {
    const near = p.x > 0 && p.x < W && R() < .7
    for (let n = 0; n < 60; n++) {
      [p.gx, p.gy] = near ? [p.x + (R() - .5) * 180, p.y + (R() - .5) * 140] : [30 + R() * (W - 60), 50 + R() * (H - 90)]
      if (p.gx > 30 && p.gx < W - 30 && p.gy > 50 && p.gy < H - 40 && [[0, 0], [8, 0], [-8, 0], [0, 8], [0, -8]].every(([dx, dy]) => !wet(p.gx + dx, p.gy + dy))) break
    }
  }
  else {
    const list = zone === 'swarm' ? swarms : zone === 'flowers' ? flowers : zone === 'water' ? rafts : sites, [x, y] = list[R() * list.length | 0] ?? [W / 2, H / 2]
    p.gx = x + (R() - .5) * 2 * r
    p.gy = y + (R() - .5) * 2 * r
  }
  if (k.leg && p.x > 0) [p.gx, p.gy] = [p.x + (p.gx - p.x) * k.leg, p.y + (p.gy - p.y) * k.leg]
  p.pass = R() >= k.land
  p.wait = 0
}
