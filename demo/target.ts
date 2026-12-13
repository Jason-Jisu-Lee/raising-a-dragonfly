import { ctx } from '../core/screen/canvas'
import { pointer } from '../core/screen/pointer'
import { H, W } from '../data/look/screen'
import type { Prey } from '../world/creatures/prey'
import { draw, sim } from './target/field'
import { WAYS } from './target/ways'

const STEP = 1 / 60, CATCH_UP = .1, SLOW = .25, ZOOM = 2, DIGITS = /^Digit(\d)$/
const c = document.querySelector('canvas')!, g = ctx(c), nav = document.querySelector('nav')!, line = document.querySelector('p')!
let way = 0, t = 0, acc = 0, last = performance.now(), px = -1, py = -1, hot: Prey | null = null, mark: Prey | null = null, since = 0, chase = true, slow = false, frozen = false
c.width = W
c.height = H
pointer(ZOOM, devicePixelRatio || 1)

const add = (name: string, go: () => void) => {
  const b = nav.appendChild(document.createElement('button'))
  b.textContent = name
  b.onclick = go
  return b
}
const ways = WAYS.map((w, i) => add(`${i} ${w.name}`, () => way = i))
nav.appendChild(document.createElement('span'))
const hunts = add('Swarm attacks', () => chase = !chase), slo = add('Slow motion x0.25', () => slow = !slow)
const pick = (p = hot) => p && ([mark, since] = [mark === p ? null : p, t])
c.onpointermove = e => {
  const b = c.getBoundingClientRect()
  ;[px, py] = [(e.clientX - b.left) * W / b.width, (e.clientY - b.top) * H / b.height]
}
c.onpointerleave = () => px = -1
c.onclick = () => pick()
onkeydown = e => {
  const i = +(e.code.match(DIGITS)?.[1] ?? -1)
  if (WAYS[i]) way = i
  if (e.code === 'KeyA') pick()
}

requestAnimationFrame(function loop(now) {
  acc = Math.min(acc + (now - last) / 1000, CATCH_UP)
  last = now
  for (; acc >= STEP; acc -= STEP) {
    if (frozen) continue
    sim.herd.mark = chase ? mark : null
    sim.step(STEP * (slow ? SLOW : 1), t += STEP * (slow ? SLOW : 1))
    if (mark && !sim.prey.list.includes(mark)) mark = null
  }
  hot = px < 0 ? null : sim.prey.at(px, py, hot)
  draw(g, t, WAYS[way], hot, mark, t - since)
  ways.forEach((b, i) => b.classList.toggle('on', i === way))
  hunts.classList.toggle('on', chase)
  slo.classList.toggle('on', slow)
  line.textContent = WAYS[way].line
  requestAnimationFrame(loop)
})

Object.assign(window, { demo: { sim, way: (i: number) => way = i, point: (x: number, y: number) => [px, py] = [x, y], pick, freeze: (on: boolean) => frozen = on, wait: (s: number) => t += s, state: () => ({ hot, mark, t, since }) } })
