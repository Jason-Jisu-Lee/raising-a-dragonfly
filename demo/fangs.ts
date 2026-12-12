import { ctx, mk } from '../core/screen/canvas'
import { DF } from '../data/dragonfly/body'
import { COLOR, HUES, type Color } from '../data/dragonfly/colors'
import { FLY } from '../data/dragonfly/flight'
import { wear } from '../world/dragonfly/sprite/sheet'
import { place, where } from '../world/place/place'
import { fangs } from './evo/fangsheet'
import { STYLES } from './evo/fangstyles'

type Make = (c: Color) => (heading: number, frame: number, grab?: number) => HTMLCanvasElement[]

const GAP = 34, XS = [17, 47, 85], SW = GAP * 9, SH = 46, Y = 18, R = 5, Z = 6, n = DF.flapFrames, HEADS = [0, 20, 8], UP = FLY.height, OX = 170, OY = 128, HEAD = 2.6 * DF.scale
const STILL = [n, n, n, n + 1, n, n + 2], OPTS: [string, string, Make][] = [['Now', 'Today: a gold jaw pixel shows only on the bite frames', c => wear(c)], ...STYLES.map(([a, b, f]): [string, string, Make] => [a, b, c => fangs(f, c)])]
where.stage = 1
const art = place().art, main = document.querySelector('main')!, nav = document.querySelector('nav')!

const rows = OPTS.map(([name, line, make], i) => {
  const sec = main.appendChild(document.createElement('section')), g = ctx(sec.appendChild(mk(SW * 2, SH * 2 + 4 + (2 * R + 1) * Z)))
  sec.insertAdjacentHTML('afterbegin', `<h2><b>${i}</b>${name}</h2><p>${line}</p>`)
  g.imageSmoothingEnabled = false
  return { g, s: ctx(mk(SW, SH)), make, sheet: make(COLOR) }
})

const tabs = HUES.map(([c, name]) => {
  const b = nav.appendChild(document.createElement('button'))
  b.textContent = name
  b.onclick = () => {
    for (const r of rows) r.sheet = r.make(c)
    tabs.forEach(t => t.classList.toggle('on', t === b))
  }
  return b
})
tabs[0].classList.add('on')

function draw({ g, s, sheet }: typeof rows[number], t: number) {
  s.drawImage(art, OX, OY, SW, SH, 0, 0, SW, SH)
  const flies = HEADS.concat(HEADS, HEADS).map((h, i) => {
    const k = i / 3 | 0, [spr, sh] = sheet(h, k === 1 ? STILL[t / .25 % STILL.length | 0] : Math.floor(t * FLY.beat * n) % n, k > 1 ? (t / .5 | 0) % 3 : 0)
    const x = k * GAP * 3 + XS[i % 3], a = h * Math.PI * 2 / DF.headings
    return { x, spr, sh, half: spr.width >> 1, hx: Math.floor(x + .5 + HEAD * Math.sin(a)) - R, hy: Math.floor(Y + .5 - HEAD * Math.cos(a)) - R }
  })
  for (const f of flies) s.drawImage(f.sh, Math.round(f.x + UP * .45) - f.half, Math.round(Y + UP * .7) - f.half)
  for (const f of flies) s.drawImage(f.spr, f.x - f.half, Y - f.half)
  g.drawImage(s.canvas, 0, 0, SW * 2, SH * 2)
  flies.forEach((f, i) => g.drawImage(s.canvas, f.hx, f.hy, 2 * R + 1, 2 * R + 1, i * GAP * 2 + 1, SH * 2 + 4, (2 * R + 1) * Z, (2 * R + 1) * Z))
}

requestAnimationFrame(function loop(ms) {
  for (const r of rows) draw(r, ms / 1000)
  requestAnimationFrame(loop)
})
