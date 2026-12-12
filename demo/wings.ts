import { ctx, mk } from '../core/screen/canvas'
import { DF } from '../data/dragonfly/body'
import { COLOR } from '../data/dragonfly/colors'
import { FLY, REST, VARY } from '../data/dragonfly/flight'
import { wear } from '../world/dragonfly/sprite/sheet'
import { place, where } from '../world/place/place'
import { sheet, STEPS } from './evo/wingsheet'

where.stage = 1
const n = DF.flapFrames, HEADS = [[0, 0, -7], [8, 7, 0], [20, -2, 1]], W = 200, H = 48, X = 96, Y = 136, GAP = 33, game = wear(COLOR), main = document.querySelector('main')!
const OPTS: [string, string, (h: number, f: number, s: number) => HTMLCanvasElement[]][] = [
  ['Now', 'Today\'s wings, for comparison.', (h, f) => game(h, f)],
  ['Lacework', 'Denser cross veins split the wings into rows of small bright cells, in flight too.', sheet({ lace: ['#eef8f6', '#72a9a7'] })],
  ['Amber Roots', 'A soft amber stain at each wing base, larger on the hind wings.', sheet({ root: ['#ebc983', '#c4934a'] })],
  ['Smoke Tips', 'Smoky wing tips that fade in just before the stigma.', sheet({ tip: ['#8b9c9c', '#5c6e70'] })],
  ['Shimmer', 'A pale glint with a faint violet sheen runs from base to tip every 2 seconds.', sheet({ shine: ['#f7fffe', '#d9d2f2'] })],
  ['Hawker', 'Bold black stigma, a nodus mark mid-wing and a pale gold leading edge.', sheet({ hawk: '#efe3a6' })],
]

const rows = OPTS.map(([name, line, get], i) => {
  const sec = main.appendChild(document.createElement('section')), g = ctx(mk(W, H)), z = ctx(mk(W, H))
  sec.innerHTML = `<div><h2><b>${i}</b>${name}</h2><p>${line}</p></div>`
  sec.firstChild!.appendChild(g.canvas)
  sec.appendChild(z.canvas)
  Object.assign(g.canvas.style, { width: W * 2 + 'px', height: H * 2 + 'px' })
  Object.assign(z.canvas.style, { width: W * 4 + 'px', height: H * 4 + 'px' })
  return { g, z, get }
})
const warm = rows.flatMap(({ get }) => HEADS.flatMap(([h]) => Array.from({ length: (n + 3) * STEPS }, (_, i) => () => get(h, i % (n + 3), i / (n + 3) | 0))))

requestAnimationFrame(function loop(ms) {
  const t = ms / 1000, flap = Math.floor(t * FLY.beat * n * VARY.hover) % n, step = Math.floor(t * STEPS / 2) % STEPS, bob = Math.round(Math.sin(t * 2.1) * FLY.bob), r = t % 3
  const rest = r < REST.flick ? [n + 1, n, n + 2, n][r / REST.flick * 4 | 0] : n
  for (const { g, z, get } of rows) {
    g.drawImage(place().art, X, Y, W, H, 0, 0, W, H)
    const flies = [0, 1, 2, 3, 4, 5].map(i => {
      const [h, ox, oy] = HEADS[i % 3], [spr, sh] = get(h, i < 3 ? rest : flap, step), hh = FLY.height + (i < 3 ? 0 : bob), x = 17 + i * GAP + ox, y = 18 + oy, c = spr.width >> 1
      g.drawImage(sh, Math.round(x + hh * .45) - c, Math.round(y + hh * .7) - c)
      return () => g.drawImage(spr, x - c, y - c)
    })
    flies.forEach(f => f())
    z.drawImage(g.canvas, 0, 0)
  }
  const end = performance.now() + 3
  while (warm.length && performance.now() < end) warm.pop()!()
  requestAnimationFrame(loop)
})
