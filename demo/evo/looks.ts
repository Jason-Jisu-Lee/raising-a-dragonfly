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

export type Traits = { body?: boolean; wings?: number; fangs?: boolean }

export const ZOOM = 1.15, WIDE = 1.15, BROWN = '#8a5a2c', PICK = 2
export const LACES: [name: string, line: string, style: Style][] = [
  ['Fine lace', 'Soft cross veins, today\'s wing colors a shade apart.', { lace: ['#eef8f6', '#72a9a7'] }],
  ['Clear lace', 'Darker cross veins that make the cells easy to see.', { lace: ['#f2faf9', '#4d8482'] }],
  ['Bold lace', 'Dark veins in smaller, denser cells.', { lace: ['#f6fcfb', '#3a6668'], cell: .75 }],
]
const n = DF.flapFrames, K = DF.scale, HELD = [0, REST.tilt, -REST.tilt, VARY.dihedral], tips = STYLES.find(s => s[0] === 'Gold points')![2]

function draw(tr: Traits, col: Look, a: number, pf: number, ph: number, lift: number, still: boolean, grab: number) {
  const r = raster(size(K * (tr.wings ? WIDE : 1))), c = r.S / 2, ca = Math.cos(a), sa = Math.sin(a)
  const T: Place = (x, y, z = 0) => [c + K * (x * ca - y * sa), c + K * (x * sa + y * ca - z * lift)]
  if (tr.wings) wing(r, T, col, pf, ph, still, LACES[tr.wings - 1][2], -1, WIDE)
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
  const col = look(color), cache = new Map<number, HTMLCanvasElement[]>()
  return (heading: number, frame: number, grab = 0) => {
    const key = (heading * 16 + frame) * 4 + grab, hit = cache.get(key)
    if (hit) return hit
    const a = heading * 2 * Math.PI / DF.headings, still = frame >= n && frame < n + 3
    const [pf, ph] = frame < n ? [0, DF.hindLead].map(o => DF.amp * Math.sin(2 * Math.PI * frame / n + o)) : [HELD[frame - n], HELD[frame - n]]
    const lay = draw(tr, col, a, pf, ph, 0, still, grab), shade = pixels(lay.S, lay.S)
    lay.cover.forEach((v, i) => {
      if (v && dither(i % lay.S, i / lay.S | 0, v & 2 ? .5 : .25)) shade.u[i] = u32(WING.shadow)
    })
    const made = [draw(tr, col, a, pf, ph, DF.lift, still, grab).p.done(), shade.done()]
    cache.set(key, made)
    return made
  }
}
