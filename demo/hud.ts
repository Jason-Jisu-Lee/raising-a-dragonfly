import './hud/state'
import { ctx, mk } from '../core/screen/canvas'
import { H, W } from '../data/look/screen'
import { smooth } from '../ui/nav/smooth'
import { field } from './hud/field'
import { st } from './hud/kit'
import { busy, key, press, roll, shop } from './hud/shop'

const c = document.querySelector('canvas')!, out = ctx(c), g = ctx(mk(W, H)), nav = document.querySelector('nav')!
const tabs = ['Top tabs', 'Side rail', 'Sections'].map((name, i) => {
  const b = nav.appendChild(document.createElement('button'))
  b.textContent = `${i + 1} ${name}`
  b.onclick = () => Object.assign(st, { v: i, top: 0, menu: false })
  return b
})
let last = performance.now()
c.width = W * 2
c.height = H * 2
const point = (e: MouseEvent) => {
  const r = c.getBoundingClientRect()
  ;[st.mx, st.my] = [Math.floor((e.clientX - r.left) * W / r.width), Math.floor((e.clientY - r.top) * H / r.height)]
}
c.onmousemove = point
c.onmouseleave = () => st.mx = st.my = -1
c.onmousedown = e => (point(e), press(e.button))
c.oncontextmenu = e => e.preventDefault()
c.onwheel = e => void (roll(e.deltaY) && e.preventDefault())
onkeydown = e => key(e.key)

requestAnimationFrame(function loop(now) {
  const dt = Math.min(.05, (now - last) / 1000)
  last = now
  field(g, dt)
  shop(g, dt)
  out.setTransform(1, 0, 0, 1, 0, 0)
  out.imageSmoothingEnabled = false
  out.drawImage(g.canvas, 0, 0, W * 2, H * 2)
  out.setTransform(2, 0, 0, 2, 0, 0)
  smooth(out)
  c.style.cursor = busy() ? 'pointer' : 'default'
  tabs.forEach((b, i) => b.classList.toggle('on', i === st.v))
  requestAnimationFrame(loop)
})
