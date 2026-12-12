import { ctx } from '../core/screen/canvas'
import { H, W } from '../data/look/screen'
import { back, flip, fresh, hit, now, press, tips } from './evo/shopKit'
import { PILLARS } from './evo/shopData'
import { FULL, inList, ring } from './evo/shopRing'
import { unlocks } from './evo/shopUnlocks'

const c = document.querySelector('canvas')!, g = ctx(c)
let s = fresh(0), mx = -1, my = -1, cur = 0
c.width = W
c.height = H
PILLARS.forEach((_, p) => unlocks(g, p))

const states = ['First visit', 'Body picked'].map((name, k) => {
  const b = document.querySelector('nav')!.appendChild(document.createElement('button'))
  b.textContent = name
  b.onclick = () => [s, cur] = [fresh(k), k]
  return b
})

c.onmousemove = e => {
  const r = c.getBoundingClientRect()
  ;[mx, my] = [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]
}
c.onmouseleave = () => mx = my = -1
c.onclick = () => press(s, hit(mx, my))
c.onwheel = e => {
  if (!inList(mx, my) || /^(pick|page|later)/.test(hit(mx, my))) return
  e.preventDefault()
  s.top = Math.max(0, Math.min(FULL - 286, s.top + Math.sign(e.deltaY) * 34))
}

requestAnimationFrame(function loop() {
  const hot = hit(mx, my)
  back(g, s, hot)
  ring(g, s, hot, now())
  tips(g, hot, mx, my)
  flip()
  states.forEach((b, i) => b.classList.toggle('on', i === cur))
  c.style.cursor = /^(buy|go)/.test(hot) ? 'pointer' : 'default'
  requestAnimationFrame(loop)
})
