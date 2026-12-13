import { sound } from '../audio/player/sound'
import { short } from '../core/math/num'
import { save } from '../core/save/save'
import { ctx } from '../core/screen/canvas'
import { pointer } from '../core/screen/pointer'
import { QUESTS } from '../data/game/quests'
import { UI } from '../data/look/palette'
import { H, W } from '../data/look/screen'
import { evolveButton } from '../ui/evolve/button'
import { SPOT } from '../ui/recall/button'
import { corner } from './evolve/row'

const c = document.querySelector('canvas')!, g = ctx(c), nav = document.querySelector('nav')!, say = nav.querySelector('span')!, [CX, CY] = SPOT
const HELD = [12000, 24900, 25000, 80000], EARNED = [50000, 250000, 1200000], now = () => performance.now() / 1000
let hit = -9
save.quest = QUESTS.length
save.blood = HELD[0]
save.earned = EARNED[1]
const evo = evolveButton(() => (hit = now(), sound('flight'), true))
c.width = W
c.height = H
g.imageSmoothingEnabled = false

const add = (name: string, go: () => void) => {
  const e = nav.insertBefore(document.createElement('button'), say)
  e.textContent = name
  e.onclick = () => (go(), show())
  return e
}
const held = HELD.map(v => add('Held ' + short(v), () => void (save.blood = v)))
const earned = EARNED.map(v => add('Earned ' + short(v), () => void (save.earned = v)))

function show() {
  held.forEach((e, i) => e.classList.toggle('on', save.blood === HELD[i]))
  earned.forEach((e, i) => e.classList.toggle('on', save.earned === EARNED[i]))
  say.textContent = `Held ${short(save.blood)}   Earned ${short(save.earned)}`
}

const at = (e: MouseEvent) => {
  const r = c.getBoundingClientRect()
  return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]
}
c.onmousemove = e => void evo.hover(...at(e) as [number, number])
c.onmouseleave = () => void evo.hover(-999, -999)
c.onmousedown = e => {
  if (!e.button) evo.click(...at(e) as [number, number])
  show()
}
const fit = () => pointer(c.getBoundingClientRect().width / W, devicePixelRatio)
addEventListener('resize', fit)
fit()
show()

function flash(u: number) {
  if (u >= .3) return
  const n = Math.floor(u * 10), r = 19 + n * 3
  g.save()
  g.beginPath()
  g.rect(0, 0, CX + SPOT[2] + 4, H)
  g.clip()
  g.fillStyle = n ? UI.gold : '#fff'
  g.globalAlpha = 1 - n * .3
  for (let j = -r - 1; j <= r + 1; j++) for (let i = -r - 1; i <= r + 1; i++) if (Math.abs(Math.hypot(i, j) - r) < .5) g.fillRect(CX + i, CY + j, 1, 1)
  g.restore()
}

requestAnimationFrame(function loop() {
  corner(g)
  evo.draw(g)
  flash(now() - hit)
  requestAnimationFrame(loop)
})
