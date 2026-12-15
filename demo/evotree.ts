import { ctx } from '../core/screen/canvas'
import { DEMO } from '../data/game/demo'
import { H, W } from '../data/look/screen'
import { evolution } from '../ui/evolution/shop'

const EP = 16, c = document.querySelector('canvas')!, g = ctx(c), nav = document.querySelector('nav')!, shop = evolution()
let mx = -1, my = -1
c.width = W
c.height = H
DEMO.blur = false
shop.open(undefined, EP)

const add = (name: string, go: () => void) => nav.appendChild(Object.assign(document.createElement('button'), { textContent: name, onclick: go }))
add('First visit', () => shop.open(undefined, EP))
add('+25 EP', () => shop.state().ep += 25)
add('Own all', () => shop.tree.nodes.forEach(n => shop.state().lv[n.id] ||= 1))

c.onmousemove = e => {
  const r = c.getBoundingClientRect()
  ;[mx, my] = [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]
}
c.onmouseleave = () => mx = my = -1
c.onclick = () => shop.click()

requestAnimationFrame(function loop() {
  c.style.cursor = shop.hover(mx, my) ? 'pointer' : 'default'
  shop.draw(g)
  requestAnimationFrame(loop)
})
