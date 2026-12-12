import { ctx } from '../core/screen/canvas'
import { H, W } from '../data/look/screen'
import { back, flip, fresh, hit, now, press, tips } from './evo/shopKit'
import { ring } from './evo/shopRing'
import { tabs } from './evo/shopTabs'
import { tree } from './evo/shopTree'

const OPTS = [
  ['Ring', 'Your Dragonfly in the middle, the pillars around it, upgrades beside', ring],
  ['Tabs', 'Tabs across the top, your Dragonfly on display at the side', tabs],
  ['Tree', 'Your Dragonfly is the root, each pillar a branch of upgrade nodes', tree],
] as const
const STATES = ['First visit', 'Body picked', 'Main page']
const c = document.querySelector('canvas')!, g = ctx(c), say = document.querySelector('p')!, all = OPTS.map(() => fresh(0))
let opt = 0, mx = -1, my = -1
c.width = W
c.height = H

const add = (where: string, label: string, go: () => void) => {
  const b = document.querySelector(where)!.appendChild(document.createElement('button'))
  b.textContent = label
  b.onclick = go
  return b
}
const show = (i: number) => {
  opt = i
  history.replaceState(null, '', '#' + (i + 1))
  say.innerHTML = `<b>${i + 1}</b> ${OPTS[i][0]}: ${OPTS[i][1]}`
  picks.forEach((b, j) => b.classList.toggle('on', i === j))
}
const picks = OPTS.map(([name], i) => add('#opts', `${i + 1} ${name}`, () => show(i)))
const states = STATES.map((name, k) => add('#states', name, () => all[opt] = fresh(k)))

c.onmousemove = e => {
  const r = c.getBoundingClientRect()
  ;[mx, my] = [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]
}
c.onmouseleave = () => mx = my = -1
c.onclick = () => press(all[opt], hit(mx, my))
show(Math.max(0, Math.min(2, +location.hash.slice(1) - 1 || 0)))

requestAnimationFrame(function loop() {
  const s = all[opt], hot = hit(mx, my), k = !s.open.length ? 0 : s.page < 0 ? 2 : s.page === 0 && s.open[0] === 0 ? 1 : -1
  back(g, s, hot)
  OPTS[opt][2](g, s, hot, now())
  tips(g, hot, mx, my)
  flip()
  states.forEach((b, i) => b.classList.toggle('on', i === k))
  c.style.cursor = /^(buy|pick|page|go)/.test(hot) ? 'pointer' : 'default'
  requestAnimationFrame(loop)
})
