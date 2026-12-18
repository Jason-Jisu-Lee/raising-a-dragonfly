import { hash } from '../../core/math/noise'
import { ctx, mk, type Ctx } from '../../core/screen/canvas'

export const R = 26
const PAD = 16, SIZE = R * 2 + 1, WIDE = SIZE + PAD * 2, REACH = 9, BALLS = [[0, 0, 0, 0, 11], [2.6, 1.4, 0, 1, 8], [1.8, 3.2, 2, 3, 8], [3.4, 2.2, 4, 1.5, 7], [1.2, 3.8, 1, 5, 7]]
const STATIC = [[8, 8, 10], [138, 138, 138], [242, 242, 242]], RED = [255, 32, 80], CYAN = [32, 224, 255]
const sheet = ctx(mk(WIDE, SIZE)), img = sheet.createImageData(WIDE, SIZE)

function put(x: number, y: number, c: number[], a = 1) {
  if (x < 0 || x >= WIDE) return
  const j = (y * WIDE + x) * 4
  img.data.set(c, j)
  img.data[j + 3] = a * 255
}

export function strange(g: Ctx, x: number, y: number, t: number) {
  const tick = Math.floor(t * 12), grain = Math.floor(t * 20), balls = BALLS.map(([a, b, p, q, r], i) => [i ? REACH * Math.sin(t * a + p) : 0, i ? REACH * Math.cos(t * b + q) : 0, r * r])
  img.data.fill(0)
  for (let j = 0; j < SIZE; j++) {
    let lo = -1, hi = -1
    for (let i = 0; i < SIZE; i++) {
      let f = 0
      for (const [bx, by, rr] of balls) f += rr / ((i - R - bx) ** 2 + (j - R - by) ** 2 + 1)
      if (f > .72) [lo, hi] = [lo < 0 ? i : lo, i]
    }
    if (lo < 0) continue
    const band = Math.floor((y + j) / 2), k = hash(band, tick, 1), half = (hi - lo) / 2 * (k < .2 ? 1.8 : k < .5 ? .5 : 1), mid = PAD + (lo + hi) / 2 + Math.round((hash(band, tick, 2) - .5) * 6)
    const a = Math.round(mid - half), b = Math.round(mid + half)
    for (let i = a; i <= b; i++) {
      const v = hash(i, j, grain)
      put(i, j, STATIC[v < .5 ? 0 : v < .8 ? 1 : 2])
    }
    for (const d of [1, 2]) put(a - d, j, RED, .8 / d), put(b + d, j, CYAN, .8 / d)
  }
  sheet.putImageData(img, 0, 0)
  g.drawImage(sheet.canvas, Math.round(x) - R - PAD, Math.round(y) - R)
}
