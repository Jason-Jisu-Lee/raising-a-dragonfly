import { vnoise } from '../../core/math/noise'
import { H, W } from '../../data/look/screen'
import { NESTS } from '../../data/game/map'
import { POND } from '../../data/place/looks'
import { ROWS, SHADES, TONES } from '../../data/place/pondart'
import { baked } from './baked'
import { kit } from './kit'
import { shape, tidy } from './land'
import { STONE } from './rocks'

const CW = 40, CH = 23, WIDE = 18.8, TALL = 10.4, CX = W / 2, CY = 182

export function pond(seed: number) {
  const art = (globalThis as { pondart?: { land?: Uint8Array; rows: string[]; tones: string[]; shades: string[][] } }).pondart ?? { rows: ROWS, tones: TONES, shades: SHADES }
  const K = kit(seed, POND, 1, art.shades), { R } = K, s = seed % 997
  const pool = (i: number, j: number, k: number, c = 1) => i >= c && j >= c && i < (CW - 1) * c && j < (CH - 2) * c && (i / c / 17.5) ** 2 + (j / c / 6.4) ** 2 > 1 &&
    (((i + .5) / c - CW / 2) / (WIDE * k)) ** 2 + (((j + .5) / c - 11.4) / (TALL * k)) ** 2 < .72 + vnoise(i / c / 3.2, j / c / 2.6, s) * .5
  const rim = (a: number, k: number): [number, number] => [Math.round(CX + Math.cos(a) * WIDE * 16 * k), Math.round(CY + Math.sin(a) * TALL * 16 * k)]
  const coast = (a: number, back: number): [number, number] => {
    let k = .4
    while (k < 1.3 && K.wet(...rim(a, k + .02), 4)) k += .02
    return rim(a, k - back)
  }
  K.lay(art.land ?? shape(tidy((i, j) => !pool(i, j, 1), CW, CH)), shape(tidy((i, j) => pool(i, j, .6, 2), CW * 2, 45), 8, 3), shape(tidy((i, j) => vnoise(i / 9, j / 7, s + 4) > .56, CW * 2, 45), 8, 3))
  baked(K.b, art.rows, art.tones)
  ;[[2.95, 3], [1.78, 2], [.62, 3], [-.42, 2]].forEach(([a, n]) => {
    const [x, y] = coast(a, .07)
    K.reeds(x, y + 8, n)
    K.blooms(x + (x < CX ? -30 : 30), y - 10, 2, [4])
  })
  ;[[2.5, .56, 7], [-.95, .52, 5], [1.25, .56, 6]].forEach(([a, k, n]) => K.pads(...rim(a, k), n))
  K.pads(...rim(.1, .66), 3, false)
  K.stones(...coast(2.2, .03), 4)
  ;[[42, 114, 5, [0, 1, 5, 3]], [66, 326, 6, [1, 0, 2, 3]], [522, 338, 6, [5, 0, 1, 3]], [608, 200, 3, [2, 0]], [604, 92, 3, [0, 5]], [336, 352, 3, [1, 3]]].forEach(([x, y, n, kinds]) => K.blooms(x as number, y as number, n as number, kinds as number[]))
  K.stones(590, 300, 2)
  for (let i = 0, n = 0; i < 400 && n < 26; i++) {
    const x = Math.round(10 + R() * (W - 20)), y = Math.round(20 + R() * (H - 24)), clear = K.zones.every(z => Math.abs(z.x - x) > z.rx + 2 || Math.abs(z.y - y) > z.ry + 6) && !(x > 330 && y < 60) && !(x < 70 && y < 30)
    if (!clear || !K.dry(x, y, 9)) continue
    if (++n % 4) K.tuft(x, y)
    else K.sprite(STONE[2], x, y, R() < .5, K.k, 1)
  }
  for (let i = 0, last: number[][] = []; i < 500 && last.length < 14; i++) {
    const x = Math.round(8 + R() * (W - 16)), y = Math.round(40 + R() * (H - 48)), shore = K.wet(x, y - 6) || K.wet(x - 7, y - 2) || K.wet(x + 7, y - 2)
    if (!K.dry(x, y, 2) || !shore || last.some(([lx, ly]) => Math.hypot(lx - x, ly - y) < 34)) continue
    last.push([x, y])
    K.tuft(x, y)
  }
  K.swarms.splice(0, Infinity, ...NESTS[1][0])
  K.zone('open', CX, CY, 96, 50)
  return K.done()
}
