import { ctx } from '../core/screen/canvas'
import { H, W } from '../data/look/screen'
import { STYLES } from './evo/shopCards'
import { back, flip, fresh, hit, now, press, tips } from './evo/shopKit'
import { PILLARS } from './evo/shopData'
import { FULL, inList, ring } from './evo/shopRing'
import { unlocks } from './evo/shopUnlocks'

const c = document.querySelector('canvas')!, g = ctx(c), nav = document.querySelector('nav')!
let s = fresh(), mx = -1, my = -1
c.width = W
c.height = H
PILLARS.forEach((_, p) => unlocks(g, p, false, 0))

const add = (name: string, go: () => void) => {
  const b = nav.appendChild(document.createElement('button'))
  b.textContent = name
  b.onclick = go
  return b
}
const looks = STYLES.map((name, i) => add(`${i + 1} ${name}`, () => s.style = i))
nav.appendChild(document.createElement('span'))
const states = ['First visit', ...PILLARS.map(p => p.name)].map((name, k) => add(name, () => void (k ? s.open = s.open.includes(k - 1) ? s.open.filter(p => p !== k - 1) : [...s.open, k - 1] : s = fresh(s.style))))
const lit = (k: number) => k ? s.open.includes(k - 1) : !s.open.length

c.onmousemove = e => {
  const r = c.getBoundingClientRect()
  ;[mx, my] = [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]
}
c.onmouseleave = () => mx = my = -1
c.onclick = () => press(s, hit(mx, my))
c.onwheel = e => {
  if (!inList(mx, my) || hit(mx, my).startsWith('pillar')) return
  e.preventDefault()
  s.top = Math.max(0, Math.min(FULL - 286, s.top + Math.sign(e.deltaY) * 34))
}

requestAnimationFrame(function loop() {
  const hot = hit(mx, my)
  back(g, s, hot)
  ring(g, s, hot, now())
  tips(g, hot, mx, my)
  flip()
  looks.forEach((b, i) => b.classList.toggle('on', i === s.style))
  states.forEach((b, i) => b.classList.toggle('on', lit(i)))
  c.style.cursor = /^(buy|go)/.test(hot) ? 'pointer' : 'default'
  requestAnimationFrame(loop)
})
