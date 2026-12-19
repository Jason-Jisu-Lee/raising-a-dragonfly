import type { Key } from './board'
import { flora, type Bloom } from './flora'
import type { Base } from './kit'
import { blades, TUFT } from './reeds'
import { FLAT } from './rocks'

const PATCH = [[0, 0], [15, -6], [-14, -4], [8, 9], [-9, 11], [25, 5], [-26, 7], [3, -15], [31, -10], [-31, -8]]
const ROCKS = [[0, 0, 0], [22, 8, 1], [-18, 10, 1], [10, 16, 2], [-8, -9, 2], [30, -2, 2]]

export function props({ R, b, k, L, pick, sprite, queue, dry, wet, cover, flowers, sites, perches, zone }: Base) {
  const grey = { b: L.rock[0], c: L.rock[1], d: L.rock[2] }
  const stone = (kind: number, x: number, y: number, flip: boolean) => queue(y + FLAT[kind].length, () => {
    const rows = FLAT[kind], w = rows[0].length, pool = [...L.water, ...L.depth]
    const foot = Array.from({ length: w }, (_, i) => rows.map(r => r[flip ? w - 1 - i : i]).lastIndexOf('b')), over = () => rows.some((r, j) => [...r].some((c, i) => c !== '.' && b.is(x + (flip ? w - 1 - i : i), y + j, pool)))
    for (let k = 0; k < 12 && over() && !foot.some((j, i) => j >= 0 && b.is(x + i, y + j + 1, pool)); k++) y++
    const sunk = foot.map((j, i) => j >= 0 && b.is(x + i, y + j + 1, pool))
    b.art(rows, x, y, grey, flip)
    foot.forEach((j, i) => {
      if (j < 0) return
      if (sunk[i]) b.set(x + i, y + j, L.water[1]), b.set(x + i, y + j + 1, L.water[i % 3 ? 3 : 4])
      else if (!wet(x + i, y + j + 1)) b.dim(x + i, y + j + 1)
    })
  })
  return {
    stone,
    tuft(x: number, y: number, flip = R() < .5) {
      cover.push([x, y - 3])
      queue(y, () => blades(b, pick(TUFT), x, y, { ...k, 5: k[6], 6: k[7] }, flip))
    },
    blooms(x: number, y: number, n: number, kinds: number[]) {
      const flip = R() < .5 ? -1 : 1, old: Bloom[] = []
      PATCH.slice(0, n).forEach(([dx, dy], i) => {
        const kind = kinds[i % kinds.length], bx = x + dx * flip, by = y + dy
        if (dry(bx, by, 6)) old.push([kind, bx, by, R() < .5, []])
      })
      flora(x, y, n, old, dry).forEach(([, bx, by, fl, art]) => {
        const w = art[0].length, foot = art[art.length - 1].indexOf('6'), c = foot < 0 ? w >> 1 : foot
        sprite(art, bx - (fl ? w - 1 - c : c), by - art.length, fl, k, 0, true)
        flowers.push([bx, by - art.length + 3])
      })
      zone('flowers', x, y - 8, n > 5 ? 40 : 26, n > 3 ? 22 : 16)
    },
    stones(x: number, y: number, n: number) {
      ROCKS.slice(0, n).forEach(([dx, dy, s]) => {
        const art = FLAT[s], sy = y + dy - art.length
        stone(s, x + dx - (art[0].length >> 1), sy, R() < .5)
        if (s > 1) return
        sites.push([x + dx, sy + 4])
        perches.push({ x: x + dx, y: sy + 5, h: 2 })
      })
      zone('stones', x + 4, y - 2, 30, 20)
    },
    rock(x: number, y: number, rows: string[], over: string[], perch: number, key: Key) {
      const w = rows[0].length, cx = x + (w >> 1), top = y + rows.findIndex(r => /[^.]/.test(r))
      queue(y + rows.length, () => {
        b.art(rows, x, y, key)
        b.art(over, x, y, key)
      })
      if (!perch) return
      zone('stones', cx, y + (rows.length >> 1), (w >> 1) + 2, (rows.length >> 1) + 2)
      sites.push([cx, top + 4])
      perches.push({ x: cx, y: top + 5, h: 2 })
    },
  }
}
