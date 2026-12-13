import { ctx, mk } from '../core/screen/canvas'
import { pointer } from '../core/screen/pointer'
import { UI } from '../data/look/palette'
import { H, W } from '../data/look/screen'
import { text, width } from '../ui/text/text'
import { live } from './evolve/kit'
import { LOOKS } from './evolve/list'
import { corner } from './evolve/row'

const c = document.querySelector('canvas')!, g = ctx(c), nav = document.querySelector('nav')!, say = nav.querySelector('span')!, b = ctx(mk(W, H))
const CW = W / 4, CH = H / 3, HEAD = 13, FROM = H - CH + HEAD, Z = 3, ZW = W / Z | 0, ZY = H - H / Z
const one = LOOKS.map(live), all = LOOKS.map(live)
let pick = -1, zoom = false, mx = -999, my = -999
c.width = W
c.height = H
g.imageSmoothingEnabled = false

const add = (name: string, go: () => void) => {
  const e = nav.appendChild(document.createElement('button'))
  e.textContent = name
  e.onclick = go
  return e
}
const picks = ['All', ...LOOKS.map((_, i) => String(i + 1))].map((n, k) => add(n, () => {
  pick = k - 1
  one[pick]?.reset()
  show()
}))
const lens = add('Zoom', () => void (zoom = !zoom, show()))

function show() {
  picks.forEach((e, k) => e.classList.toggle('on', k === pick + 1))
  lens.classList.toggle('on', zoom)
  lens.style.visibility = pick < 0 ? 'hidden' : ''
  const l = LOOKS[pick]
  say.textContent = say.title = l ? `${pick + 1} ${l.name}: ${l.says}` : 'All 12 at game size'
}

function aim(): [ReturnType<typeof live>, number, number] | null {
  if (pick >= 0) return [one[pick], zoom ? mx / Z : mx, zoom ? ZY + my / Z : my]
  const i = Math.floor(mx / CW), j = Math.floor(my / CH), y = my - j * CH - HEAD
  return i < 0 || i > 3 || j < 0 || j > 2 ? null : [all[j * 4 + i], y < 0 ? -999 : mx - i * CW, y < 0 ? -999 : FROM + y]
}

const set = () => pick < 0 ? all : [one[pick]]
const at = (e: MouseEvent) => {
  const r = c.getBoundingClientRect()
  ;[mx, my] = [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]
}
c.onmousemove = at
c.onmouseleave = () => void (mx = my = -999)
c.onmousedown = e => {
  at(e)
  const t = aim()
  if (!e.button && t) t[0].press(t[1], t[2])
}
c.onmouseup = e => {
  at(e)
  const t = aim()
  set().forEach(l => l === t?.[0] ? l.release(t[1], t[2]) : l.release(-999, -999))
}
const fit = () => pointer(c.getBoundingClientRect().width / W, devicePixelRatio)
addEventListener('resize', fit)
fit()
show()

requestAnimationFrame(function loop() {
  const t = aim()
  set().forEach(l => l === t?.[0] ? l.move(t[1], t[2]) : l.move(-999, -999))
  if (pick >= 0) {
    const to = zoom ? b : g
    corner(to)
    one[pick].draw(to)
    if (zoom) g.drawImage(b.canvas, 0, ZY, ZW, H / Z, 0, 0, ZW * Z, H)
  } else {
    g.fillStyle = UI.night
    g.fillRect(0, 0, W, H)
    all.forEach((l, k) => {
      const x = k % 4 * CW, y = (k / 4 | 0) * CH, n = String(k + 1)
      g.save()
      g.beginPath()
      g.rect(x + 1, y + HEAD, CW - 1, CH - HEAD)
      g.clip()
      g.translate(x, y + HEAD - FROM)
      corner(g)
      l.draw(g)
      g.restore()
      text(g, n, x + 5, y + 10, UI.gold)
      text(g, l.look.name, x + 10 + width(n), y + 10, UI.text)
    })
  }
  requestAnimationFrame(loop)
})
