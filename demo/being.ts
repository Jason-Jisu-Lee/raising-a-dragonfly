import { sound } from '../audio/player/sound'
import { ctx, type Ctx } from '../core/screen/canvas'
import { pointer } from '../core/screen/pointer'
import { H, W } from '../data/look/screen'
import { note } from '../ui/parts/note'
import { width } from '../ui/text/text'
import { arrive } from './being/arrive'
import { card } from './being/card'
import { chip } from './being/chip'
import { edges } from './being/edges'
import { hud } from './being/hud'
import { ICON_COUNT, look } from './being/icon'
import { prompt } from './being/prompt'
import { row, rowTip, slotAt } from './being/row'
import { side } from './being/side'
import { AT, clock, SAY } from './being/words'
import { world } from './being/world'

const STYLES: [string, (g: Ctx, t: number) => void, string][] = [
  ['Style 1', side, 'Side banner: slides in under the objective for 6 s'],
  ['Style 2', edges, 'Red edges: a heartbeat at the screen edges until 10:00, the line fades after 6 s'],
  ['Style 3', chip, 'Timer chip: top center until 10:00, the last 10 s blink'],
]
const MOMENTS: [string, number, boolean, boolean, string][] = [
  ['9:00 warning', 537, false, true, 'A later run: the warning alone, Retreat already in slot 5'],
  ['First time', 537, true, false, 'The first warning: 1.5 s later slot 5 appears and the card pauses the game'],
  ['Slot 5', 542, false, true, 'After Got it: slot 5 stays ringed with Hold 5 until used'],
  ['Retreat', 552, false, true, 'Hold 5 or hold-click slot 5 for 0.8 s; letting go early cancels'],
  ['10:00', 596, false, true, 'The warning ends and the being arrives'],
]
const c = document.querySelector('canvas')!, g = ctx(c), [top, bottom] = document.querySelectorAll('nav div'), [say, run] = bottom.querySelectorAll('span'), scene = world(), box = card(() => tell = true)
const NW = Math.max(...SAY.done.map(width)) + 10
let style = 0, moment = 1, t = 0, a = 0, first = false, five = false, tell = false, held = -1, lit = 9, out = false, mouse = false, hot = -1, mx = -999, my = -999, last = performance.now(), no: number[] = []
c.width = W
c.height = H
g.imageSmoothingEnabled = false

const add = (name: string, go: () => void) => {
  const e = top.appendChild(document.createElement('button'))
  e.textContent = name
  e.onclick = go
  return e
}
const styles = STYLES.map(([n], i) => add(n, () => void (style = i, go(moment))))
top.appendChild(document.createElement('i'))
const moments = MOMENTS.map(([n], i) => add(n, () => go(i)))
top.appendChild(document.createElement('i'))
const icons = Array.from({ length: ICON_COUNT }, (_, i) => add(`Icon ${i + 1}`, () => void (look.n = i, icons.forEach((e, k) => e.classList.toggle('on', k === i)))))
icons[0].classList.add('on')

function go(i: number) {
  moment = i
  ;[, t, first, five] = MOMENTS[i]
  ;[tell, held, lit, out, mouse, no] = [i === 2, -1, 9, false, false, []]
  scene.reset()
  box.shut()
  styles.forEach((e, k) => e.classList.toggle('on', k === style))
  moments.forEach((e, k) => e.classList.toggle('on', k === i))
  say.textContent = say.title = `${STYLES[style][2]}. ${MOMENTS[i][4]}`
}

const now = () => performance.now() / 1000
const balk = (i: number) => void (no[i] = now(), sound('tired'))
const press = () => out ? balk(4) : five && held < 0 && (held = 0, sound('tap'))
const release = () => void (held = -1, mouse = false)

addEventListener('keydown', e => {
  if (box.shown()) return box.key(e.key)
  if (e.repeat) return
  if (e.key === '5') press()
  else if (e.key >= '1' && e.key <= '4') balk(+e.key - 1)
})
addEventListener('keyup', e => void (e.key === '5' && !mouse && release()))
const at = (e: MouseEvent) => {
  const r = c.getBoundingClientRect()
  ;[mx, my] = [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]
  const was = hot
  hot = box.shown() ? -1 : slotAt(five ? 5 : 4, mx, my)
  if (hot >= 0 && hot !== was) sound('hover')
  if (mouse && hot !== 4) release()
  box.hover(mx, my)
}
c.onmousemove = at
c.onmouseleave = () => void ((mouse && release()), hot = -1)
c.onmousedown = e => {
  at(e)
  if (e.button) return
  if (box.shown()) return box.click(mx, my)
  if (hot === 4) mouse = true, press()
  else if (hot >= 0) balk(hot)
}
addEventListener('mouseup', () => void (mouse && release()))
const fit = () => pointer(c.getBoundingClientRect().width / W, devicePixelRatio)
addEventListener('resize', fit)
fit()
go(1)

requestAnimationFrame(function loop(ms) {
  const dt = Math.min(.05, Math.max(0, ms - last) / 1000), frozen = box.shown()
  last = ms
  lit += dt
  if (!frozen) {
    a += dt
    if (!out) t += dt
    scene.step(a, dt)
    if (first && !five && t >= AT.warn + AT.card) five = true, sound('cork'), box.open()
    if (held >= 0 && (held += dt) >= AT.hold) [held, lit, out, tell] = [-1, 0, true, false], sound('flight'), scene.flee()
  }
  const shown = `Run ${clock(t)}`
  if (run.textContent !== shown) run.textContent = shown
  scene.draw(g, a)
  if (!out) arrive(g, t)
  hud(g)
  row(g, five ? 5 : 4, hot, no, held >= 0 ? held / AT.hold : 0, lit, out, now())
  if (!out) STYLES[style][1](g, t)
  if (tell) prompt(g, held >= 0)
  rowTip(g, hot)
  box.draw(g)
  if (out && scene.gone()) note(g, SAY.done, W - NW >> 1, 150, false, false, NW, true)
  requestAnimationFrame(loop)
})
