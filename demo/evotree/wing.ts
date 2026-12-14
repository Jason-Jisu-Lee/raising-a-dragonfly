import { dither } from '../../core/draw/dither'
import { u32 } from '../../core/screen/canvas'
import { DF } from '../../data/dragonfly/body'
import { WING } from '../../data/dragonfly/colors'
import type { Look } from '../../world/dragonfly/sprite/look'
import { gap, mix, type Place, type Pt, type Raster } from '../../world/dragonfly/sprite/raster'

type Pair = [fill: string, vein: string]
export type Style = { lace?: Pair, cell?: number, root?: Pair, tip?: Pair, shine?: Pair, hawk?: string }

export function wing({ S, p: px, put, line }: Raster, T: Place, col: Look, phF: number, phH: number, still: boolean, st: Style, sweep: number, grow = 1) {
  const [fill, vein] = st.lace || [col.fill, col.vein], under = (p: Pt) => px.u[Math.floor(p[1]) * S + Math.floor(p[0])]
  for (const kind of ['hind', 'fore'] as const) for (const s of [-1, 1]) {
    const w = DF[kind], L = w.L * grow, chord = w.chord * grow, fore = kind === 'fore', ph = fore ? phF : phH
    const dx = s * Math.cos(w.sweep), dy = Math.sin(w.sweep), flip = dx > 0 ? -1 : 1, nx = -dy * flip, ny = dx * flip
    const span = Math.cos(ph), rise = Math.sin(ph), lead: Pt[] = [], trail: Pt[] = []
    for (let k = 0; k <= 8; k++) {
      const u = k / 8, bx = s * .7 + dx * L * u * span, by = w.ry + dy * L * u * span, z = L * u * rise
      const cw = fore
        ? chord * Math.pow(Math.sin(Math.PI * (.08 + .92 * u)), .55) + .2
        : chord * Math.pow(Math.sin(Math.PI * (.3 + .7 * u)), .6) * (1 - .25 * u) + .2
      lead.push(T(bx + nx * cw * .3, by + ny * cw * .3, z))
      trail.push(T(bx - nx * cw * .7, by - ny * cw * .7, z))
    }
    const at = (u: number, v: number) => {
      const k = Math.min(7, u * 8 | 0), f = u * 8 - k
      return mix(mix(lead[k], lead[k + 1], f), mix(trail[k], trail[k + 1], f), v)
    }
    const each = (paint: (p: Pt, u: number, v: number) => string | 0 | undefined) => {
      for (let k = 0; k < 8; k++) {
        const n = Math.ceil(Math.max(gap(lead[k], lead[k + 1]), gap(trail[k], trail[k + 1])) * 2) || 1
        for (let i = 0; i < n; i++) {
          const f = i / n, A = mix(lead[k], lead[k + 1], f), Z = mix(trail[k], trail[k + 1], f), u = (k + f) / 8, m = Math.ceil(gap(A, Z) * 2) || 1
          for (let j = 0; j <= m; j++) {
            const p = mix(A, Z, j / m), c = paint(p, u, j / m)
            if (c) put(p, c, 1)
          }
        }
      }
    }
    const fade = (p: Pt, level: number) => dither(Math.floor(p[0]), Math.floor(p[1]), level)
    const R = fore ? .26 : .42, glint = sweep - (fore ? 0 : .1)
    each((_, u, v) => u < .1 || st.lace && (u * L / (st.cell ?? 1) + (v > .42 ? .5 : 0)) % 1 < .3 || still && v > .5 && u * L * .7 % 1 < .2 ? vein : fill)
    line(lead.map((q, k) => mix(q, trail[k], .42)), vein, 1)
    line(trail, vein, 1)
    each((p, u) => {
      const pair = st.root && u < R && fade(p, (R - u) / .12) ? st.root
        : st.tip && u > .72 && fade(p, (u - .72) / .1) ? st.tip
        : st.shine && Math.abs(u - glint) < .05 ? st.shine : 0, was = under(p)
      return pair && (was === u32(fill) ? pair[0] : was === u32(vein) ? pair[1] : 0)
    })
    if (st.hawk) line(lead.slice(1, 7).map((q, k) => mix(q, trail[k + 1], .2)), st.hawk, 1)
    line(lead, WING.costa, 1)
    if (st.hawk) {
      line([at(.5, 0), at(.5, .4)], WING.costa, 1)
      for (const d of [0, .15, .3]) line([at(.75, d), at(.9, d)], WING.stigma, 1)
    } else if (still) put(at(.5, .25), WING.costa, 1)
    for (const d of [0, .2]) line([mix(mix(lead[6], lead[7], .5), mix(trail[6], trail[7], .5), d), mix(lead[7], trail[7], d)], WING.stigma, 1)
  }
}
