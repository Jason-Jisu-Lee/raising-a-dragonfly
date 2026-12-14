import { ctx } from '../core/screen/canvas'
import { H, W } from '../data/look/screen'
import { card, marks } from './evotree/card'
import { build } from './evotree/data'
import { end } from './evotree/end'
import { can, flip, fresh, hit, now, press, root } from './evotree/kit'
import { lanes } from './evotree/lanes'
import { back, side } from './evotree/side'

const over = Math.max(0, Math.min(3, +(new URLSearchParams(location.search).get('end') ?? 0))), tree = build(), began = now()
const c = document.querySelector('canvas')!, g = ctx(c), nav = document.querySelector('nav')!
let s = fresh(), mx = -1, my = -1
c.width = W
c.height = H

const add = (name: string, go: () => void) => nav.appendChild(Object.assign(document.createElement('button'), { textContent: name, onclick: go }))
add('First visit', () => s = fresh())
add('+25 EP', () => s.ep += 25)
add('Own all', () => tree.nodes.forEach(n => s.lv[n.id] ||= 1))

c.onmousemove = e => {
  const r = c.getBoundingClientRect()
  ;[mx, my] = [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]
}
c.onmouseleave = () => mx = my = -1
c.onclick = () => over || press(s, tree, hit(mx, my))

requestAnimationFrame(function loop() {
  const hot = over ? '' : hit(mx, my), n = tree.by[hot]
  back(g, s)
  lanes(g, s, tree, hot)
  side(g, s, hot, now())
  if (over) end(g, over - 1, now() - began)
  else marks(g, s, tree, hot), card(g, s, tree, hot, mx, my)
  flip()
  c.style.cursor = hot === 'go' || n && (can(s, n) || root(hot)) ? 'pointer' : 'default'
  requestAnimationFrame(loop)
})
