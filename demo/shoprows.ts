import { ctx } from '../core/screen/canvas'
import { pointer } from '../core/screen/pointer'
import { UI } from '../data/look/palette'
import { H, W } from '../data/look/screen'
import { DX, Y } from '../ui/shop/plan'
import { text, width } from '../ui/text/text'
import { live } from './shoprows/live'
import { LAYOUTS } from './shoprows/list'
import { scene } from './shoprows/scene'

const c = document.querySelector('canvas')!, g = ctx(c), nav = document.querySelector('nav')!, say = nav.querySelector('span')!, bg = scene(), all = LAYOUTS.map(live)
const CW = W / 4, CH = H / 2, HEAD = 12
let pick = -1, mx = -999, my = -999
c.width = W
c.height = H
g.imageSmoothingEnabled = false

const add = (name: string, go: () => void) => {
  const e = nav.appendChild(document.createElement('button'))
  e.textContent = name
  e.onclick = () => (go(), e.blur())
  return e
}
const picks = ['All', ...LAYOUTS.map((_, i) => String(i + 1))].map((n, k) => add(n, () => (pick = k - 1, show())))

function show() {
  picks.forEach((e, k) => e.classList.toggle('on', k === pick + 1))
  const l = LAYOUTS[pick]
  say.textContent = say.title = l ? `${pick + 1} ${l.name}: ${l.says}` : 'All 8 at game size, each cropped to its drawer'
}

const cell = (k: number) => [k % 4 * CW, (k / 4 | 0) * CH]
const shift = (k: number) => [cell(k)[0] + CW - 3 - DX, cell(k)[1] + HEAD + 2 - Y]

function aim(): [number, number, number] {
  if (pick >= 0) return [pick, mx, my]
  const i = Math.floor(mx / CW), j = Math.floor(my / CH), k = j * 4 + i, [tx, ty] = shift(k)
  return i < 0 || i > 3 || j < 0 || j > 1 ? [-1, 0, 0] : my - cell(k)[1] < HEAD ? [k, -999, -999] : [k, mx - tx, my - ty]
}

const at = (e: MouseEvent) => {
  const r = c.getBoundingClientRect()
  ;[mx, my] = [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]
}
c.onmousemove = at
c.onmouseleave = () => void (mx = my = -999)
c.onmousedown = e => {
  at(e)
  const [k, x, y] = aim()
  if (!e.button) all[k]?.press(x, y)
}
addEventListener('mouseup', () => all.forEach(l => l.lift()))
const fit = () => pointer(c.getBoundingClientRect().width / W, devicePixelRatio)
addEventListener('resize', fit)
fit()
show()

requestAnimationFrame(function loop() {
  const [p, x, y] = aim()
  all.forEach((l, k) => k === p ? l.move(x, y) : l.move(-999, -999))
  if (pick >= 0) {
    bg.move(mx, my)
    bg.back(g)
    bg.rail(g)
    all[pick].draw(g)
    all[pick].card(g, mx, my)
    bg.tip(g)
  } else {
    g.fillStyle = UI.night
    g.fillRect(0, 0, W, H)
    all.forEach((l, k) => {
      const [cx, cy] = cell(k), [tx, ty] = shift(k), n = String(k + 1)
      g.save()
      g.beginPath()
      g.rect(cx + 1, cy + HEAD, CW - 2, CH - HEAD - 1)
      g.clip()
      g.translate(tx, ty)
      bg.back(g)
      l.draw(g)
      g.restore()
      text(g, n, cx + 4, cy + 9, UI.gold)
      text(g, l.l.name, cx + 9 + width(n), cy + 9, UI.text)
    })
  }
  requestAnimationFrame(loop)
})
