import './hud/state'
import { sound } from '../audio/player/sound'
import { unlock } from '../core/save/wild'
import { ctx, mk } from '../core/screen/canvas'
import { PREY } from '../data/enemies/enemies'
import TABS from '../data/lair/list.json'
import { UI } from '../data/look/palette'
import { H, W } from '../data/look/screen'
import { smooth } from '../ui/nav/smooth'
import { INK } from '../ui/shop/card'
import { shopRail } from '../ui/shop/shop'
import { where } from '../world/place/place'
import { field, sim } from './hud/field'

const HUE: Record<string, string> = { Anatomy: '#e58aa0', Instinct: '#8fd3ff', Swarm: '#8fc4c2', Appetite: '#d9c76c', Wildlife: '#9ccf7a' }
const home = (name: string) => HUE[TABS.find(t => t.side === 'Lair' && t.items.some(it => it.name === name))?.name ?? ''] ?? UI.gold
const LOOKS: [string, typeof INK][] = [
  ['Off-white title, gray text', { name: () => UI.text, say: '#aaa293', num: UI.text }],
  ['Gold title, off-white text', { name: () => UI.gold, say: UI.text, num: '' }],
  ['Category title', { name: home, say: UI.text, num: '' }],
]
const c = document.querySelector('canvas')!, out = ctx(c), g = ctx(mk(W, H)), nav = document.querySelector('nav')!
const shop = shopRail(() => {
  const w = unlock()
  if (!w) return void (sound('tired'), shop.balk())
  sound('buy')
  if (w.kind && PREY[w.kind].stage === where.stage) sim.prey.join(w.kind)
}, name => void (name === 'Dragonfly' && sim.herd.eggs.push(0)))
const picks = LOOKS.map(([name, ink], i) => {
  const b = nav.appendChild(document.createElement('button'))
  b.textContent = `${i + 1} ${name}`
  b.onclick = () => (Object.assign(INK, ink), picks.forEach(p => p.classList.toggle('on', p === b)))
  return b
})
let last = performance.now(), mx = -1, my = -1
c.width = W * 2
c.height = H * 2
const point = (e: MouseEvent) => {
  const r = c.getBoundingClientRect()
  ;[mx, my] = [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]
  shop.hover(mx, my)
}
c.onpointermove = point
c.onpointerdown = e => (point(e), shop.click(mx, my) || shop.place(mx, my, e.button))
c.oncontextmenu = e => e.preventDefault()
c.onwheel = e => void (shop.roll(Math.sign(e.deltaY)) && e.preventDefault())
onkeydown = e => e.key >= '1' && e.key <= '9' ? shop.cast(+e.key - 1) : e.key === 'Escape' && shop.cancel()
setInterval(() => shop.hover(mx, my), 100)
picks[1].click()

requestAnimationFrame(function loop(now) {
  const dt = Math.min(.05, (now - last) / 1000)
  last = now
  field(g, dt)
  shop.draw(g, sim)
  shop.tips(g)
  out.setTransform(1, 0, 0, 1, 0, 0)
  out.imageSmoothingEnabled = false
  out.drawImage(g.canvas, 0, 0, W * 2, H * 2)
  out.setTransform(2, 0, 0, 2, 0, 0)
  smooth(out)
  requestAnimationFrame(loop)
})
