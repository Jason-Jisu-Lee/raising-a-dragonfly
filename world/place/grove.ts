import { ctx, mk } from '../../core/screen/canvas'
import { H, W } from '../../data/look/screen'
import { decor } from './decor'
import type { Place } from './kit'
import { dark, leafy } from './leafy'

export const UNDER = .35
const TREE = [[.5, .19, .25], [.24, .3, .21], [.77, .31, .21], [.13, .55, .2], [.5, .48, .25], [.87, .57, .2], [.3, .78, .23], [.56, .83, .21], [.8, .8, .2]]
export const TOPS = [[330, 3, 0, 96], [210, 9, 650, 372]]
const BUSHES = [[196, 34, 44, 3], [218, 54, 28, 4], [600, 56, 58, 0], [628, 78, 34, 5], [574, 76, 26, 6], [606, 92, 50, 9, 1], [238, 322, 40, 2], [44, 300, 30, 10], [334, 30, 36, 13, 1], [352, 44, 24, 14], [498, 306, 44, 17, 1], [476, 322, 26, 18]]
const FERNS = [[176, 214, 1.2], [188, 226, .9], [166, 228, 1], [200, 212, .7], [150, 236, .8], [206, 236, .6], [36, 280, 1], [50, 288, .7], [584, 286, 1.1], [598, 296, .8], [572, 300, .7], [470, 200, .9]]

export function grove(p: Place): Place {
  const g = ctx(p.art), d = decor(g, p.look, (x, y) => p.wet(x, y))
  const a = d.spot(292, 246, 21 * .7)
  d.bush(a[0] - 12, a[1] - 26, 40, 7)
  d.boulder(a[0], a[1], 21, 13, 50, .6)
  d.boulder(a[0] + 24, a[1] + 9, 8, 5, 51, .3)
  d.boulder(a[0] - 20, a[1] + 12, 5, 3, 52, 0)
  ;[[-22, 2, 1.2], [-12, 15, .9], [16, 18, 1], [30, -4, .7]].forEach(([dx, dy, k], i) => d.fern(a[0] + dx, a[1] + dy, 70 + i, k))
  d.caps(a[0] - 6, a[1] + 17, [[0, 0, 3], [7, 2, 2], [-5, 3, 1.5]])
  const b = d.boulder(520, 150, 15, 9, 53, .45)
  d.boulder(b[0] - 17, b[1] + 6, 6, 4, 54, .5)
  ;[[14, 8, .9], [-8, 12, .7]].forEach(([dx, dy, k], i) => d.fern(b[0] + dx, b[1] + dy, 80 + i, k))
  d.boulder(64, 318, 11, 7, 55, .7)
  BUSHES.forEach(([x, y, size, seed, bloom]) => d.bush(x, y, size, seed, !!bloom))
  FERNS.forEach(([x, y, k], i) => d.fern(x, y, 60 + i, k))
  d.caps(132, 228, [[0, 0, 3], [8, 3, 2], [-6, 4, 2], [3, 9, 1.5], [14, -3, 1.5]])
  d.caps(96, 244, [[0, 0, 2], [6, 2, 1.5]])
  const roof = mk(W, H), r = ctx(roof)
  g.globalAlpha = .4
  for (const [size, seed, x, y] of TOPS) {
    const c = leafy(size, TREE, 10, seed, p.look.leaf)
    g.drawImage(dark(c, p.look.shade[0]), x - size / 2 + 7, y - size / 2 + 9)
    r.drawImage(c, x - size / 2, y - size / 2)
  }
  g.globalAlpha = 1
  const a8 = r.getImageData(0, 0, W, H).data, hid = new Uint8Array(W * H)
  for (let i = 0; i < W * H; i++) hid[i] = +(a8[i * 4 + 3] > 0)
  return { ...p, roof, hid: (x, y) => x >= 0 && y >= 0 && x < W && y < H && !!hid[(y | 0) * W + (x | 0)] }
}
