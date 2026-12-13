import { save } from '../core/save/save'
import { ctx } from '../core/screen/canvas'
import { pointer } from '../core/screen/pointer'
import { H, W } from '../data/look/screen'
import { blood } from '../ui/blood/blood'
import { evolveButton } from '../ui/evolve/button'
import { SPOT } from '../ui/recall/button'
import { corner } from './evolve/row'
import { evolveBox } from './evolvebox/box'
import { facts, sample } from './evolvebox/words'

const c = document.querySelector('canvas')!, g = ctx(c), nav = document.querySelector('nav')!, box = evolveBox(), evo = evolveButton(() => false)
const NAMES = ['1 Dialog', '2 Conversion', '3 Warning', '4 Compact', '5 Ledger', '6 Ready Ring'], SAMPLES = ['250k earned', '1.2M earned']
c.width = W
c.height = H
g.imageSmoothingEnabled = false

const add = (name: string, go: () => void) => {
  const e = nav.appendChild(document.createElement('button'))
  e.textContent = name
  e.onclick = () => (go(), e.blur(), show())
  return e
}
let style = 0
const styles = NAMES.map((n, i) => add(n, () => box.show(style = i)))
const samples = SAMPLES.map((n, i) => add(n, () => (sample.n = i, box.show(style))))
add('Reopen', () => box.show(style))

function show() {
  ;[save.blood, save.earned] = [facts().heldN, facts().earnedN]
  styles.forEach((e, i) => e.classList.toggle('on', i === style))
  samples.forEach((e, i) => e.classList.toggle('on', i === sample.n))
}

const at = (e: MouseEvent) => {
  const r = c.getBoundingClientRect()
  return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height] as const
}
c.onmousemove = e => box.open() ? box.hover(...at(e)) : void evo.hover(...at(e))
c.onmouseleave = () => box.open() ? box.hover(-999, -999) : void evo.hover(-999, -999)
c.onmousedown = e => {
  const [x, y] = at(e)
  if (e.button) return
  if (box.open()) return box.press(x, y)
  if (Math.hypot(x - SPOT[0], y - SPOT[1]) < 17) evo.hover(-999, -999), box.show(style)
}
addEventListener('mouseup', e => box.release(...at(e)))
addEventListener('keydown', e => {
  if (/^(Enter|Escape| |Arrow)/.test(e.key)) e.preventDefault()
  if (!e.repeat) box.key(e.key, false)
})
addEventListener('keyup', e => box.key(e.key, true))
const fit = () => pointer(c.getBoundingClientRect().width / W, devicePixelRatio)
addEventListener('resize', fit)
fit()
show()
box.show()

requestAnimationFrame(function loop() {
  corner(g)
  blood(g, save.blood, false, false)
  evo.draw(g)
  box.draw(g)
  requestAnimationFrame(loop)
})
