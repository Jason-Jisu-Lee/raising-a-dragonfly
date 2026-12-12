import { ctx, mk } from '../core/screen/canvas'
import { DF } from '../data/dragonfly/body'
import { COLOR } from '../data/dragonfly/colors'
import { FLY, REST, VARY } from '../data/dragonfly/flight'
import { place, where } from '../world/place/place'
import { dragon, LACES } from './evo/looks'

where.stage = 1
const n = DF.flapFrames, POSES = [[0, 0, 2], [0, 1, 2], [8, 1, 0], [20, 1, -2]], W = 186, H = 54, X = 96, Y = 136, main = document.querySelector('main')!
const OPTS: [string, string, number][] = [['Now', 'Today\'s wings, for comparison.', 0], ...LACES.map(([name, line], i): [string, string, number] => [name, 'Wings 15% bigger. ' + line, i + 1])]

const rows = OPTS.map(([name, line, w], i) => {
  const sec = main.appendChild(document.createElement('section')), g = ctx(mk(W, H)), z = ctx(mk(W, H)), get = dragon(COLOR, { wings: w })
  sec.innerHTML = `<div><h2><b>${i}</b>${name}</h2><p>${line}</p></div>`
  sec.firstChild!.appendChild(g.canvas)
  sec.appendChild(z.canvas)
  Object.assign(g.canvas.style, { width: W * 2 + 'px', height: H * 2 + 'px' })
  Object.assign(z.canvas.style, { width: W * 4 + 'px', height: H * 4 + 'px' })
  return { g, z, get }
})

requestAnimationFrame(function loop(ms) {
  const t = ms / 1000, flap = Math.floor(t * FLY.beat * n * VARY.hover) % n, bob = Math.round(Math.sin(t * 2.1) * FLY.bob), r = t % 3
  const rest = r < REST.flick ? [n + 1, n, n + 2, n][r / REST.flick * 4 | 0] : n
  for (const { g, z, get } of rows) {
    g.drawImage(place().art, X, Y, W, H, 0, 0, W, H)
    const flies = POSES.map(([h, mode, oy], i) => {
      const [spr, sh] = get(h, mode ? flap : rest), hh = FLY.height + (mode ? bob : 0), x = 24 + i * 46, y = 22 + oy, c = spr.width >> 1
      g.drawImage(sh, Math.round(x + hh * .45) - c, Math.round(y + hh * .7) - c)
      return () => g.drawImage(spr, x - c, y - c)
    })
    flies.forEach(f => f())
    z.imageSmoothingEnabled = false
    z.drawImage(g.canvas, 0, 0)
  }
  requestAnimationFrame(loop)
})
