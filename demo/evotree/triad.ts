import type { Ctx } from '../../core/screen/canvas'
import type { Tree } from './data'
import { live, wire, type State } from './kit'
import { cell, crest, fuse } from './node'

type P = [number, number]
const AT: P[] = [[58, 290], [224, 86], [390, 290]], MID: P = [224, 209], LABEL: [number, number, 'c'?][] = [[58, 337, 'c'], [264, 80], [390, 337, 'c']]
const on = ([x, y]: P, [u, v]: P, d: number): P => {
  const len = Math.hypot(u - x, v - y)
  return [Math.round(x + (u - x) * d / len), Math.round(y + (v - y) * d / len)]
}
const gap = (a: P, b: P) => Math.hypot(b[0] - a[0], b[1] - a[1])

function spots() {
  const at: Record<string, P> = { tri: MID }
  AT.forEach((p, c) => {
    const far = gap(p, MID) - 14
    at['r' + c] = p
    at[`${c}.0`] = on(p, MID, 38 + (far - 38) * .3)
    at[`${c}.1`] = on(p, MID, 38 + (far - 38) * .68)
    AT.forEach((q, o) => {
      if (o === c) return
      const len = gap(p, q), a = on(p, q, len * .22), nx = -(q[1] - p[1]) / len, ny = (q[0] - p[0]) / len, out = Math.sign((a[0] - MID[0]) * nx + (a[1] - MID[1]) * ny)
      at[`${c}${o}.0`] = a
      at[`${c}${o}.1`] = on(p, q, len * .36)
      at[`${c}${o}.2`] = [Math.round(a[0] + nx * out * 30), Math.round(a[1] + ny * out * 30)]
      at[`p${Math.min(c, o)}${Math.max(c, o)}`] = on(p, q, len / 2)
    })
  })
  return at
}

const SPOT = spots()

export function triad(g: Ctx, s: State, tree: Tree, hot: string) {
  for (const n of tree.nodes) for (const need of n.needs) wire(g, [SPOT[need], SPOT[n.id]], live(s, tree, need, n.id))
  AT.forEach(([x, y], c) => crest(g, s, tree, c, x, y, hot, LABEL[c]))
  for (const n of tree.nodes) if (n.id[0] !== 'r') (n.cats.length > 1 ? fuse : cell)(g, s, n, SPOT[n.id][0], SPOT[n.id][1], hot)
}
