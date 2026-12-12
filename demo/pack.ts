import { ctx } from '../core/screen/canvas'
import { where } from '../world/place/place'
import { draw } from './pack/draw'
import { VIEW, type Scene } from './pack/kit'
import { done, scene, tick } from './pack/scene'
import { WAYS } from './pack/ways'

const STEP = 1 / 60, SLOW = .25, CATCH_UP = .1, DIGITS = /^Digit(\d)$/

where.stage = 1
const c = document.querySelector('canvas')!, g = ctx(c), nav = document.querySelector('nav')!, line = document.querySelector('p')!
let s = scene(0), slow = false, paused = false, acc = 0, last = performance.now()
c.width = VIEW.w
c.height = VIEW.h

const add = (name: string, go: () => void) => {
  const b = nav.appendChild(document.createElement('button'))
  b.textContent = name
  b.onclick = go
  return b
}
const ways = WAYS.map((w, i) => add(`${i} ${w.name}`, () => s = scene(i)))
nav.appendChild(document.createElement('span'))
const slo = add('Slow motion x0.25', () => slow = !slow)
onkeydown = e => {
  const i = +(e.code.match(DIGITS)?.[1] ?? -1)
  if (WAYS[i]) s = scene(i)
}

requestAnimationFrame(function loop(now) {
  acc = Math.min(acc + (now - last) / 1000, CATCH_UP)
  last = now
  for (; acc >= STEP && !paused; acc -= STEP) {
    tick(s, STEP * (slow ? SLOW : 1))
    if (done(s)) s = scene(s.way)
  }
  draw(g, s)
  ways.forEach((b, i) => b.classList.toggle('on', i === s.way))
  slo.classList.toggle('on', slow)
  line.textContent = WAYS[s.way].line
  requestAnimationFrame(loop)
})

Object.assign(window, { demo: { scene, tick, use: (x: Scene) => (s = x, paused = true), draw: () => draw(g, s), now: () => s } })
