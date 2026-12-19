import { hash, vnoise } from '../../core/math/noise'
import { H, W } from '../../data/look/screen'
import type { Look } from '../../data/place/looks'
import type { Board } from './board'
import { reach, spread, type Mask } from './land'
import type { Field } from './meadow'

const FACE = 5, FOAM = '#####..###.#######...####.##...######.#..', FRINGE = '#..##.#...#.##..#.#....##.#..#.', GRIT = '....#.......#....#.........#...'
const RIPPLE = [['######', '..###'], ['####'], ['###.....', '....####'], ['#####', '.##'], ['###']]
const BLADE = [['#.#', '.#.'], ['#.#.#', '.#.#.'], ['#', '#'], ['.#', '#.'], ['#.', '.#']]
const STEPS = [3, 9, 17, 30, 43]

export function ground(b: Board, land: Mask, L: Look, field: Field, seed: number, calm: number) {
  const far = spread(land), dry = reach(land.map(v => 1 - v), 14), { water: w, grass: g, earth: e, depth: d } = L
  const soil = (x: number, y: number) => !!land[Math.min(H - 1, Math.max(0, y)) * W + Math.min(W - 1, Math.max(0, x))]
  const dash = (x: number, y: number, k: number) => hash(Math.floor((x + hash(y, 0, k) * 40) / (3 + hash(y, 1, k) * 4)), y, k + 3) - .5
  const band = (x: number, y: number) => {
    const v = far[y * W + x] + (vnoise(x / 23, y / 13, seed + 5) - .5) * 6 + dash(x, y, seed + 9) * 4
    return STEPS.findIndex(s => v < s) + 1 || STEPS.length
  }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x
    if (land[i]) {
      let s = 0
      while (s <= FACE && soil(x, y + s + 1)) s++
      const hang = s === FACE - 1 && FRINGE[x * 3 % FRINGE.length] === '#', grit = s > 0 && s < 4 && GRIT[(x * 5 + s * 11) % GRIT.length] === '#'
      b.set(x, y, s < FACE ? hang ? g[1] : grit ? e[3] : e[s ? s < 3 ? 1 : 2 : 0] : s === FACE ? g[3] : !soil(x, y - 1) || !soil(x - 1, y) || !soil(x + 1, y) ? field.ramp[5] : field.ramp[field.tone(x, y)])
      continue
    }
    let n = 0
    while (n < 8 && !soil(x, y - n - 1)) n++
    b.set(x, y, n === 0 ? FOAM[(x * 3 + y) % FOAM.length] === '#' ? w[4] : d[3] : far[i] < 1.5 ? hash(x, y, seed + 6) < .4 ? w[4] : d[0] : n < 6 + dash(x, y, seed + 2) * 3 ? d[n < 2 ? 3 : 4] : d[band(x, y) - 1])
  }
  for (let y = 1; y < H; y++) for (let x = 0; x < W; x++) if (soil(x, y) && !soil(x, y - 1) && soil(x, y + FACE + 1) && hash(x, y, seed + 7) < .3)
    for (let k = 1, tall = 1 + (hash(x, y, seed + 8) * 3 | 0); k <= tall; k++) b.set(x, y - k, field.ramp[6])
  const marks = (set: string[][], cw: number, ch: number, fill: number, ok: (x: number, y: number) => string | false | undefined) => {
    for (let cy = 0; cy * ch < H; cy++) for (let cx = 0; cx * cw < W; cx++) {
      if (hash(cx, cy, seed) > fill * (hash(cx >> 2, cy >> 2, seed + 5) > .45 ? 1.5 : .35)) continue
      const art = set[hash(cx, cy, seed + 1) * set.length | 0], x = cx * cw + (hash(cx, cy, seed + 2) * (cw - 8) | 0), y = cy * ch + (hash(cx, cy, seed + 3) * (ch - 3) | 0)
      const wide = Math.max(...art.map(r => r.length)), col = x + wide < W && y + 2 < H && ok(x, y)
      if (col && ok(x + wide, y) === col && ok(x, y + 2) === col && ok(x + wide, y + 2) === col) b.art(art, x, y, { '#': col })
    }
  }
  marks(RIPPLE, 44, 22, .5 * calm, (x, y) => !soil(x, y) && far[y * W + x] > 12 && d[band(x, y) - 2])
  marks(BLADE, 18, 12, field.marks, (x, y) => soil(x, y) && dry[y * W + x] > 9 && field.ramp[Math.min(field.ramp.length - 1, field.tone(x, y) + 3)])
}
