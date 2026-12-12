import { ctx } from '../core/screen/canvas'
import { H, W } from '../data/look/screen'
import { back, flip, fresh, hit, now, press, tips } from './evo/shopKit'
import { PILLARS } from './evo/shopData'
import { ring } from './evo/shopRing'
import { unlocks } from './evo/shopUnlocks'

const c = document.querySelector('canvas')!, g = ctx(c)
let s = fresh(0), mx = -1, my = -1
c.width = W
c.height = H
PILLARS.forEach((_, p) => unlocks(g, p, false, ''))

const states = ['First visit', 'Body picked', 'Main page'].map((name, k) => {
  const b = document.querySelector('nav')!.appendChild(document.createElement('button'))
  b.textContent = name
  b.onclick = () => s = fresh(k)
  return b
})

c.onmousemove = e => {
  const r = c.getBoundingClientRect()
  ;[mx, my] = [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]
}
c.onmouseleave = () => mx = my = -1
c.onclick = () => press(s, hit(mx, my))

requestAnimationFrame(function loop() {
  const hot = hit(mx, my), k = !s.open.length ? 0 : s.page < 0 ? 2 : s.page === 0 && s.open[0] === 0 ? 1 : -1
  back(g, s, hot)
  ring(g, s, hot, now())
  tips(g, hot, mx, my)
  flip()
  states.forEach((b, i) => b.classList.toggle('on', i === k))
  c.style.cursor = /^(buy|pick|page|go)/.test(hot) ? 'pointer' : 'default'
  requestAnimationFrame(loop)
})
