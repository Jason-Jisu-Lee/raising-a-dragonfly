import { ctx } from '../core/screen/canvas'
import { H, W } from '../data/look/screen'
import { card, marks } from './evotree/card'
import { clado } from './evotree/clado'
import { build } from './evotree/data'
import { eye } from './evotree/eye'
import { can, flip, fresh, hit, now, press, root } from './evotree/kit'
import { lanes } from './evotree/lanes'
import { back, side } from './evotree/side'
import { tabs } from './evotree/tabs'
import { triad } from './evotree/triad'

const v = Math.max(1, Math.min(5, +(new URLSearchParams(location.search).get('v') ?? 1))) - 1
const draw = [lanes, triad, clado, tabs, eye][v], tree = build(v === 1)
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
c.onclick = () => press(s, tree, hit(mx, my))

requestAnimationFrame(function loop() {
  const hot = hit(mx, my), n = tree.by[hot]
  back(g, s)
  draw(g, s, tree, hot)
  side(g, s, hot, now())
  marks(g, s, tree, hot)
  card(g, s, tree, hot, mx, my)
  flip()
  c.style.cursor = hot.startsWith('tab:') || hot === 'go' || n && (can(s, n) || root(hot)) ? 'pointer' : 'default'
  requestAnimationFrame(loop)
})
