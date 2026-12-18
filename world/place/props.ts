import { BLOOM } from './blooms'
import type { Key } from './board'
import type { Base } from './kit'
import { blades, TUFT } from './reeds'
import { STONE } from './rocks'

export type Rocks = { art: string[][][]; dry: Key; wet: Key }

const PATCH = [[0, 0], [15, -6], [-14, -4], [8, 9], [-9, 11], [25, 5], [-26, 7], [3, -15], [31, -10], [-31, -8]]
const ROCKS = [[0, 0, 0], [22, 8, 1], [-18, 10, 1], [10, 16, 2], [-8, -9, 2], [30, -2, 2]]

export function props({ R, b, k, pick, sprite, queue, dry, wet, cover, flowers, sites, perches, zone }: Base) {
  const used = [0, 0, 0], old: Rocks = { art: STONE.map(a => [a]), dry: k, wet: k }
  const rock = (set: Rocks, s: number) => set.art[s][used[s]++ % set.art[s].length]
  const lay = (set: Rocks, art: string[], x: number, y: number, turn: boolean, drop: number, flip = turn && set === old) => queue(y + art.length, () => {
    b.cast(art.map(r => r.replace(/[rs]/g, '.')), x, y, drop, drop + 1, flip)
    b.art(art, x, y, (px, py) => py > y + art.length - 4 && wet(px, py) ? set.wet : set.dry, flip)
  })
  return {
    tuft(x: number, y: number, flip = R() < .5) {
      cover.push([x, y - 3])
      queue(y, () => {
        for (let i = -4; i < 6; i++) b.dim(x + i, y + 1)
        blades(b, pick(TUFT), x, y, k, flip)
      })
    },
    blooms(x: number, y: number, n: number, kinds: number[]) {
      const flip = R() < .5 ? -1 : 1
      PATCH.slice(0, n).forEach(([dx, dy], i) => {
        const art = BLOOM[kinds[i % kinds.length]], bx = x + dx * flip, by = y + dy
        if (!dry(bx, by, 6)) return
        sprite(art, bx - (art[0].length >> 1), by - art.length, R() < .5, k, 1)
        flowers.push([bx, by - art.length + 3])
      })
      zone('flowers', x, y - 8, n > 5 ? 40 : 26, n > 3 ? 22 : 16)
    },
    stones(x: number, y: number, n: number, set = old) {
      ROCKS.slice(0, n).forEach(([dx, dy, s]) => {
        const art = rock(set, s), sx = x + dx - (art[0].length >> 1), sy = y + dy - art.length
        lay(set, art, sx, sy, R() < .5, s < 2 ? 3 : 1)
        if (s > 1) return
        sites.push([x + dx, sy + 4])
        perches.push({ x: x + dx, y: sy + 5, h: 2 })
      })
      zone('stones', x + 4, y - 2, 30, 20)
    },
    pebble(x: number, y: number, flip: boolean, set = old) {
      lay(set, rock(set, 2), x, y, flip, 1)
    },
  }
}
