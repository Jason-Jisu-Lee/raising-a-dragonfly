import type { Key } from './board'
import { flora, type Bloom } from './flora'
import { inked } from './inked'
import type { Base } from './kit'
import { plain } from './plain'
import { blades, TUFT } from './reeds'
import { STONE } from './rocks'

const PATCH = [[0, 0], [15, -6], [-14, -4], [8, 9], [-9, 11], [25, 5], [-26, 7], [3, -15], [31, -10], [-31, -8]]
const ROCKS = [[0, 0, 0], [22, 8, 1], [-18, 10, 1], [10, 16, 2], [-8, -9, 2], [30, -2, 2]]

export function props({ R, b, k, L, mode, detail, pick, sprite, queue, dry, cover, flowers, sites, perches, zone }: Base) {
  return {
    tuft(x: number, y: number, flip = R() < .5) {
      cover.push([x, y - 3])
      queue(y, () => {
        if (detail > 2) for (let i = -3; i < 5; i++) b.dim(x + i, y + 2)
        if (mode) return inked(b, L.stalk, c => blades(c, pick(TUFT), x, y, { ...k, 5: k[6], 6: k[7], 8: k[detail > 1 ? 8 : 7] }, flip))
        for (let i = -4; i < 6; i++) b.dim(x + i, y + 1)
        blades(b, pick(TUFT), x, y, k, flip)
      })
    },
    blooms(x: number, y: number, n: number, kinds: number[]) {
      const flip = R() < .5 ? -1 : 1, old: Bloom[] = []
      PATCH.slice(0, n).forEach(([dx, dy], i) => {
        const kind = kinds[i % kinds.length], bx = x + dx * flip, by = y + dy
        if (dry(bx, by, 6)) old.push([kind, bx, by, R() < .5, []])
      })
      flora(x, y, n, old, dry).forEach(([, bx, by, fl, art]) => {
        const w = art[0].length, foot = art[art.length - 1].indexOf('6'), c = foot < 0 ? w >> 1 : foot
        sprite(art, bx - (fl ? w - 1 - c : c), by - art.length, fl, k, 1, !!mode)
        flowers.push([bx, by - art.length + 3])
      })
      zone('flowers', x, y - 8, n > 5 ? 40 : 26, n > 3 ? 22 : 16)
    },
    stones(x: number, y: number, n: number) {
      ROCKS.slice(0, n).forEach(([dx, dy, s]) => {
        const art = STONE[s], sx = x + dx - (art[0].length >> 1), sy = y + dy - art.length
        sprite(art, sx, sy, R() < .5, k, s < 2 ? 3 : 1)
        if (s > 1) return
        sites.push([x + dx, sy + 4])
        perches.push({ x: x + dx, y: sy + 5, h: 2 })
      })
      zone('stones', x + 4, y - 2, 30, 20)
    },
    rock(x: number, y: number, rows: string[], perch: number, key: Key) {
      const w = rows[0].length, cx = x + (w >> 1), top = y + rows.findIndex(r => /[0-7m-q]/.test(r))
      queue(y + rows.length, () => mode ? inked(b, L.ink, c => c.art(plain(rows, detail > 1 ? 3 : 2), x, y, { ...key, p: '#5e9047' }), detail > 2 ? 1 : 0) : rows.forEach((r, j) => [...r].forEach((ch, i) => {
        if (ch === 'a' || ch === 'b') b.dim(x + i, y + j, ch === 'a' ? 1 : 2)
        else if (key[ch]) b.set(x + i, y + j, key[ch])
      })))
      if (!perch) return
      zone('stones', cx, y + (rows.length >> 1), (w >> 1) + 2, (rows.length >> 1) + 2)
      sites.push([cx, top + 4])
      perches.push({ x: cx, y: top + 5, h: 2 })
    },
  }
}
