import { dither } from '../../core/draw/dither'
import { pixels } from '../../core/draw/pixels'
import { u32 } from '../../core/screen/canvas'
import { DF } from '../../data/dragonfly/body'
import { COLOR, WING } from '../../data/dragonfly/colors'
import { REST, VARY } from '../../data/dragonfly/flight'
import { body } from '../../world/dragonfly/sprite/body'
import { look } from '../../world/dragonfly/sprite/look'
import { raster, type Place } from '../../world/dragonfly/sprite/raster'
import { size } from '../../world/dragonfly/sprite/sprite'
import { wing, type Style } from './wing'

export const STEPS = 32
const n = DF.flapFrames, HELD = [0, REST.tilt, -REST.tilt, VARY.dihedral], K = DF.scale, S = size(K), col = look(COLOR)

function sprite(st: Style, a: number, pf: number, ph: number, lift: number, still: boolean, sweep: number) {
  const r = raster(S), c = S / 2, ca = Math.cos(a), sa = Math.sin(a)
  const T: Place = (x, y, z = 0) => [c + K * (x * ca - y * sa), c + K * (x * sa + y * ca - z * lift)]
  wing(r, T, col, pf, ph, still, st, sweep)
  body(r, T, col, a, K, 0, 0)
  return r
}

export function sheet(st: Style) {
  const cache = new Map<number, HTMLCanvasElement[]>(), shades = new Map<number, HTMLCanvasElement>()
  return (heading: number, frame: number, step = 0) => {
    const sweep = st.shine ? step / STEPS * 1.6 - .25 : -1, at = heading * 16 + frame, key = at * STEPS + (sweep < 0 || sweep > 1.15 ? 0 : step), hit = cache.get(key)
    if (hit) return hit
    const a = heading * 2 * Math.PI / DF.headings, still = frame >= n && frame < n + 3
    const [pf, ph] = frame < n ? [0, DF.hindLead].map(o => DF.amp * Math.sin(2 * Math.PI * frame / n + o)) : [HELD[frame - n], HELD[frame - n]]
    if (!shades.has(at)) {
      const shade = pixels(S, S)
      sprite(st, a, pf, ph, 0, still, -1).cover.forEach((v, i) => {
        if (v && dither(i % S, i / S | 0, v & 2 ? .5 : .25)) shade.u[i] = u32(WING.shadow)
      })
      shades.set(at, shade.done())
    }
    const made = [sprite(st, a, pf, ph, DF.lift, still, sweep).p.done(), shades.get(at)!]
    cache.set(key, made)
    return made
  }
}
