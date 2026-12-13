export type P = [number, number]

export const X = 471
const A: P = [X, 157]

const TABLE: [at: P, up: boolean, way: P[]][] = [
  [[X + 70, 270], false, [[X + 39, 270], [X, 270], A]],
  [[X + 100, 90], true, [[X + 100, 121], [X + 100, 157], A]],
  [[X - 70, 90], true, [[X - 39, 90], [X, 90], A]],
]

const step = ([x, y]: P, [u, v]: P) => Array.from({ length: Math.abs(u - x) + Math.abs(v - y) }, (_, i): P => [x + Math.sign(u - x) * (i + 1), y + Math.sign(v - y) * (i + 1)])

export const WAYS = TABLE.map(([at, up, way]) => ({ at, up, way, path: way.slice(1).reduce((o, b, i) => o.concat(step(way[i], b)), [way[0]]) }))
