import { ctx, mk } from '../core/screen/canvas'
import { DF } from '../data/dragonfly/body'
import { COLOR } from '../data/dragonfly/colors'
import { FLY, REST, VARY } from '../data/dragonfly/flight'
import { place, where } from '../world/place/place'
import { dragon, STEPS, type Traits } from './evo/looks'

where.stage = 1
const n = DF.flapFrames, POSES = [[0, 0, 2], [8, 1, 0], [20, 2, -2]], W = 138, H = 54, X = 96, Y = 136, main = document.querySelector('main')!
const OPTS: [string, string, Traits][] = [
  ['Now', 'Your dragonfly today.', {}],
  ['Body', 'The whole dragonfly 15% bigger, same proportions.', { body: true }],
  ['Wings', 'Wings 10% bigger, with Lacework veins and a gold Shimmer.', { wings: true }],
  ['Fangs', 'Gold points in brown: two small fang tips at the head front.', { fangs: true }],
  ['Wings and Body', 'The bigger wings, then everything 15% bigger.', { wings: true, body: true }],
  ['All three', 'Body, Wings and Fangs together.', { body: true, wings: true, fangs: true }],
]

const rows = OPTS.map(([name, line, tr], i) => {
  const sec = main.appendChild(document.createElement('section')), g = ctx(mk(W, H)), z = ctx(mk(W, H)), get = dragon(COLOR, tr)
  sec.innerHTML = `<div><h2><b>${i}</b>${name}</h2><p>${line}</p></div>`
  sec.firstChild!.appendChild(g.canvas)
  sec.appendChild(z.canvas)
  Object.assign(g.canvas.style, { width: W * 2 + 'px', height: H * 2 + 'px' })
  Object.assign(z.canvas.style, { width: W * 4 + 'px', height: H * 4 + 'px' })
  return { g, z, get, tr }
})
const span = (k: number) => [...Array(k).keys()], note = main.appendChild(document.createElement('p'))
const warm = rows.flatMap(({ get, tr }) => POSES.flatMap(([h, mode]) => (mode ? span(n) : [n, n + 1, n + 2]).flatMap(f => (mode === 2 ? [0, 1, 2] : [0]).flatMap(b => span(tr.wings ? STEPS : 1).map(s => () => get(h, f, b, s))))))
const total = warm.length
main.querySelectorAll('section').forEach(s => s.style.visibility = 'hidden')

requestAnimationFrame(function prep() {
  const end = performance.now() + 30
  while (warm.length && performance.now() < end) warm.pop()!()
  note.textContent = warm.length ? `Drawing every frame: ${Math.round((1 - warm.length / total) * 100)}%` : ''
  if (warm.length) return requestAnimationFrame(prep)
  main.querySelectorAll('section').forEach(s => s.style.visibility = '')
  requestAnimationFrame(loop)
})

function loop(ms: number) {
  const t = ms / 1000, flap = Math.floor(t * FLY.beat * n * VARY.hover) % n, step = Math.floor(t * STEPS / 2) % STEPS, bob = Math.round(Math.sin(t * 2.1) * FLY.bob), r = t % 3
  const rest = r < REST.flick ? [n + 1, n, n + 2, n][r / REST.flick * 4 | 0] : n, bite = Math.floor(t * 2) % 3
  for (const { g, z, get } of rows) {
    g.drawImage(place().art, X, Y, W, H, 0, 0, W, H)
    const flies = POSES.map(([h, mode, oy], i) => {
      const [spr, sh] = get(h, mode ? flap : rest, mode === 2 ? bite : 0, step), hh = FLY.height + (mode ? bob : 0), x = 24 + i * 45, y = 22 + oy, c = spr.width >> 1
      g.drawImage(sh, Math.round(x + hh * .45) - c, Math.round(y + hh * .7) - c)
      return () => g.drawImage(spr, x - c, y - c)
    })
    flies.forEach(f => f())
    z.imageSmoothingEnabled = false
    z.drawImage(g.canvas, 0, 0)
  }
  requestAnimationFrame(loop)
}
