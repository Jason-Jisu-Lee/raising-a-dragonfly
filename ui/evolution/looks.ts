import { dither } from '../../core/draw/dither'
import { pixels } from '../../core/draw/pixels'
import { u32 } from '../../core/screen/canvas'
import { DF } from '../../data/dragonfly/body'
import { WING, type Color } from '../../data/dragonfly/colors'
import { REST, VARY } from '../../data/dragonfly/flight'
import { body } from '../../world/dragonfly/sprite/body'
import { look, type Look } from '../../world/dragonfly/sprite/look'
import { raster, type Place } from '../../world/dragonfly/sprite/raster'
import { size } from '../../world/dragonfly/sprite/sprite'
import { wings } from '../../world/dragonfly/sprite/wings'
import { tips } from './fangs'
import { wing } from './wing'

type Traits = { wings: number; fangs: boolean }

export const ZOOM = 1.15, WIDE = 1.2
const BROWN = '#8a5a2c', n = DF.flapFrames, K = DF.scale, HELD = [0, REST.tilt, -REST.tilt, VARY.dihedral]

function draw(tr: Traits, col: Look, a: number, pf: number, ph: number, lift: number, still: boolean) {
  const r = raster(size(K * (tr.wings || 1))), c = r.S / 2, ca = Math.cos(a), sa = Math.sin(a)
  const T: Place = (x, y, z = 0) => [c + K * (x * ca - y * sa), c + K * (x * sa + y * ca - z * lift)]
  if (tr.wings) wing(r, T, pf, ph, still, tr.wings)
  else wings(r, T, col, pf, ph, 0, still)
  body(r, T, col, a, K, 0, 0)
  if (tr.fangs) for (const p of tips(r, T)) r.put(p, BROWN, 0)
  return r
}

export function dragon(color: Color, tr: Traits) {
  const col = look(color), cache = new Map<number, HTMLCanvasElement[]>()
  return (heading: number, frame: number) => {
    const key = heading * 16 + frame, hit = cache.get(key)
    if (hit) return hit
    const a = heading * 2 * Math.PI / DF.headings, still = frame >= n && frame < n + 3
    const [pf, ph] = frame < n ? [0, DF.hindLead].map(o => DF.amp * Math.sin(2 * Math.PI * frame / n + o)) : [HELD[frame - n], HELD[frame - n]]
    const lay = draw(tr, col, a, pf, ph, 0, still), shade = pixels(lay.S, lay.S)
    lay.cover.forEach((v, i) => {
      if (v && dither(i % lay.S, i / lay.S | 0, v & 2 ? .5 : .25)) shade.u[i] = u32(WING.shadow)
    })
    const made = [draw(tr, col, a, pf, ph, DF.lift, still).p.done(), shade.done()]
    cache.set(key, made)
    return made
  }
}
