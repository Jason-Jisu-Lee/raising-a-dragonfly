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
import { STYLES } from './fangstyles'
import { wing, type Style } from './wing'

export type Traits = { body?: boolean; wings?: boolean; fangs?: boolean }

export const STEPS = 32, BODY = 1.15, WIDE = 1.1, BROWN = '#8a5a2c'
const n = DF.flapFrames, HELD = [0, REST.tilt, -REST.tilt, VARY.dihedral], LACE: Style = { lace: ['#eef8f6', '#72a9a7'], shine: ['#f4e9b4', '#cdb66a'] }
const tips = STYLES.find(s => s[0] === 'Gold points')![2]

function draw(tr: Traits, col: Look, K: number, a: number, pf: number, ph: number, lift: number, still: boolean, grab: number, sweep: number) {
  const r = raster(size(K * (tr.wings ? WIDE : 1))), c = r.S / 2, ca = Math.cos(a), sa = Math.sin(a)
  const T: Place = (x, y, z = 0) => [c + K * (x * ca - y * sa), c + K * (x * sa + y * ca - z * lift)]
  if (tr.wings) wing(r, T, col, pf, ph, still, LACE, sweep, WIDE)
  else wings(r, T, col, pf, ph, 0, still)
  body(r, T, col, a, K, 0, tr.fangs ? 0 : grab)
  if (tr.fangs) {
    const put = r.put
    r.put = (p, _, bit, solid) => put(p, BROWN, bit, solid)
    tips(r, T, grab)
    r.put = put
  }
  return r
}

export function dragon(color: Color, tr: Traits) {
  const K = DF.scale * (tr.body ? BODY : 1), col = look(color), cache = new Map<number, HTMLCanvasElement[]>(), shades = new Map<number, HTMLCanvasElement>()
  return (heading: number, frame: number, grab = 0, step = 0) => {
    const sweep = tr.wings ? step / STEPS * 1.6 - .25 : -1, at = (heading * 16 + frame) * 4 + grab, key = at * STEPS + (sweep < 0 || sweep > 1.15 ? 0 : step), hit = cache.get(key)
    if (hit) return hit
    const a = heading * 2 * Math.PI / DF.headings, still = frame >= n && frame < n + 3
    const [pf, ph] = frame < n ? [0, DF.hindLead].map(o => DF.amp * Math.sin(2 * Math.PI * frame / n + o)) : [HELD[frame - n], HELD[frame - n]]
    if (!shades.has(at)) {
      const lay = draw(tr, col, K, a, pf, ph, 0, still, grab, -1), shade = pixels(lay.S, lay.S)
      lay.cover.forEach((v, i) => {
        if (v && dither(i % lay.S, i / lay.S | 0, v & 2 ? .5 : .25)) shade.u[i] = u32(WING.shadow)
      })
      shades.set(at, shade.done())
    }
    const made = [draw(tr, col, K, a, pf, ph, DF.lift, still, grab, sweep).p.done(), shades.get(at)!]
    cache.set(key, made)
    return made
  }
}
