import { rng } from '../../core/math/rng'
import { STAND, type Blade } from './reeds'

type Wet = (x: number, y: number, far?: number) => boolean
export type Clump = [x: number, y: number, set: Blade[], flip: boolean]

export function stand(x: number, y: number, n: number, scale: number, wet: Wet): Clump[] {
  const r = rng(x * 613 + y * 389), reach = Math.round((12 + n * 8) * scale), spots: number[][] = []
  for (let t = 0; t < 1500 && spots.length < n; t++) {
    const a = r() * 6.283, d = Math.sqrt(r()) * reach, px = Math.round(x + Math.cos(a) * d), py = Math.round(y + Math.sin(a) * d)
    if (wet(px, py, 3) && !wet(px, py, 15) && spots.every(([qx, qy]) => ((qx - px) / 17) ** 2 + ((qy - py) / 7) ** 2 >= 1)) spots.push([px, py])
  }
  return spots.map(([px, py], i) => [px, py, STAND[i ? 1 + i % 2 : 0].map(([dx, dy, ...rest]): Blade => [Math.round(dx * .85), dy * 3, ...rest]), r() < .5])
}
