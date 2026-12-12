import { dither } from '../../core/draw/dither'
import { pixels } from '../../core/draw/pixels'
import { u32 } from '../../core/screen/canvas'
import { DF } from '../../data/dragonfly/body'
import { WING, type Color } from '../../data/dragonfly/colors'
import { REST, VARY } from '../../data/dragonfly/flight'
import { body } from '../../world/dragonfly/sprite/body'
import { look, type Look } from '../../world/dragonfly/sprite/look'
import { raster, type Place, type Raster } from '../../world/dragonfly/sprite/raster'
import { size } from '../../world/dragonfly/sprite/sprite'
import { wings } from '../../world/dragonfly/sprite/wings'

export type Fang = (r: Raster, T: Place, grab: number) => void

const n = DF.flapFrames, HELD = [0, REST.tilt, -REST.tilt, VARY.dihedral]

function draw(fang: Fang, a: number, pf: number, ph: number, col: Look, lift: number, grab: number, K: number, still: boolean) {
  const r = raster(size(K)), c = r.S / 2, ca = Math.cos(a), sa = Math.sin(a)
  const T: Place = (x, y, z = 0) => [c + K * (x * ca - y * sa), c + K * (x * sa + y * ca - z * lift)]
  wings(r, T, col, pf, ph, 0, still)
  body(r, T, col, a, K, 0, 0)
  fang(r, T, grab)
  return r
}

export function fangs(fang: Fang, color: Color, K = DF.scale) {
  const S = size(K), col = look(color), cache = new Map<number, HTMLCanvasElement[]>()
  return (heading: number, frame: number, grab = 0) => {
    const key = heading * 1024 + frame * 16 + grab, hit = cache.get(key)
    if (hit) return hit
    const a = heading * 2 * Math.PI / DF.headings, shade = pixels(S, S), still = frame >= n && frame < n + 3
    const [pf, ph] = frame < n ? [0, DF.hindLead].map(o => DF.amp * Math.sin(2 * Math.PI * frame / n + o)) : [HELD[frame - n], HELD[frame - n]]
    draw(fang, a, pf, ph, col, 0, grab, K, still).cover.forEach((v, i) => {
      if (v && dither(i % S, i / S | 0, v & 2 ? .5 : .25)) shade.u[i] = u32(WING.shadow)
    })
    const made = [draw(fang, a, pf, ph, col, DF.lift, grab, K, still).p.done(), shade.done()]
    cache.set(key, made)
    return made
  }
}
