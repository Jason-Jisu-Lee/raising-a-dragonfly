export type P = [number, number]
type Way = [at: P, up: boolean, way: P[]]

export const X = 448, STYLES = ['Rails', 'Arcs', 'Circuit']
const A: P = [X, 157]

const TABLE: Way[][] = [
  [[[X, 293], false, [[X, 260], A]], [[566, 157], false, [[533, 157], A]], [[X, 63], true, [[X, 96], A]]],
  [[[476, 293], false, [[476, 260], [476, 244], [X, 250], [X, 232], A]], [[566, 100], true, [[566, 133], [566, 150], [559, 157], [542, 157], A]], [[414, 63], true, [[414, 96], [414, 118], [X, 112], [X, 136], A]]],
  [[[476, 293], false, [[476, 260], [476, 244], [X, 244], A]], [[566, 100], true, [[566, 133], [566, 157], A]], [[414, 63], true, [[414, 96], [414, 112], [X, 112], A]]],
]

function step([x, y]: P, [u, v]: P) {
  const n = Math.max(Math.abs(u - x), Math.abs(v - y))
  return Array.from({ length: n }, (_, i): P => [Math.round(x + (u - x) * (i + 1) / n), Math.round(y + (v - y) * (i + 1) / n)])
}

const curve = ([a, b, c, d]: P[]) => Array.from({ length: 49 }, (_, i) => {
  const t = i / 48, s = 1 - t
  return a.map((_, k) => Math.round(s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k])) as P
})

function trace(pts: P[]) {
  const all = pts.slice(1).reduce((o, b, i) => o.concat(step(pts[i], b)), [pts[0]]), out: P[] = []
  all.forEach((c, i) => {
    const l = out[out.length - 1], n = all[i + 1]
    if (!l || !n || Math.max(Math.abs(n[0] - l[0]), Math.abs(n[1] - l[1])) > 1) out.push(c)
  })
  return out
}

export const WAYS = TABLE.map((row, s) => row.map(([at, up, way]) => ({
  at, up, path: trace(s === 1 ? [...curve(way), ...way.slice(4)] : way), knots: s === 2 ? way.slice(0, -1) : [way[0]],
})))
