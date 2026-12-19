import { rng } from '../../core/math/rng'
import { base, STAND, type Blade } from './reeds'

type Wet = (x: number, y: number, far?: number) => boolean
export type Clump = [x: number, y: number, set: Blade[], flip: boolean]

export function stand(x: number, y: number, n: number, scale: number, wet: Wet) {
  const r = rng(x * 613 + y * 389), reach = Math.round((12 + n * 8) * scale), clumps: Clump[] = []
  for (let t = 0; t < 1500 && clumps.length < n; t++) {
    const a = r() * 6.283, d = Math.sqrt(r()) * reach, px = Math.round(x + Math.cos(a) * d), py = Math.round(y + Math.sin(a) * d), flip = r() < .5
    const all = STAND[clumps.length ? 1 + clumps.length % 2 : 0].map(([dx, dy, ...rest]): Blade => [Math.round(dx * .85), dy * 3, ...rest])
    const set = all.filter(([dx, dy]) => [2, 4, 6].every(far => wet(base(all, dx, px, flip, scale), py + dy, far)))
    if (set.length > all.length * .7 && !wet(px, py, 18) && clumps.every(([qx, qy]) => ((qx - px) / 17) ** 2 + ((qy - py) / 7) ** 2 >= 1)) clumps.push([px, py, set, flip])
  }
  return clumps
}
