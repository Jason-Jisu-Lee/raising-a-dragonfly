import { save } from '../core/save/save'
import { ctx, type Ctx } from '../core/screen/canvas'
import { pointer } from '../core/screen/pointer'
import TABS from '../data/lair/list.json'
import { TAB, UI } from '../data/look/palette'
import { H, W } from '../data/look/screen'
import { note } from '../ui/parts/note'
import { panel } from '../ui/parts/panel'
import { veil } from '../ui/parts/veil'
import { drawer } from '../ui/shop/drawer'
import { X } from '../ui/shop/plan'
import { tabs, tabY } from '../ui/shop/tabs'
import { upgrade } from '../ui/shop/upgrade'
import { zones } from '../ui/shop/zones'
import { text, width } from '../ui/text/text'
import { place, where } from '../world/place/place'

type Draw = (g: Ctx, name: string, right: number, y: number) => void

where.stage = 1
Object.assign(save, { blood: 1200, quest: 17, fed: true, levels: { Siphon: 1, 'Auto Target': 1 } })
const NAMES = ['Prey', 'Anatomy', 'Instinct', 'Swarm', 'Appetite', 'Wildlife'], ON = 'Appetite', ROWS = TABS.find(t => t.name === ON)!.items.slice(0, 7).map(it => it.name), hue = (n: string) => TAB[n] ?? UI.gold
const plate = (big: boolean, solid: boolean): Draw => (g, n, right, y) => {
  const k = big ? 2 : 1, w = width(n) * k + (big ? 14 : 10), top = big ? y : y + 1
  panel(g, right - w, top, w, big ? 26 : 18, solid ? hue(n) : UI.gold, solid ? hue(n) : UI.panel)
  text(g, n, right - w + (big ? 7 : 5), top + (big ? 20 : 12), solid ? UI.panel : hue(n), undefined, undefined, k)
}
const LOOKS: [string, string, Draw][] = [
  ['Now', 'the label as it is in the game', (g, n, right, y) => note(g, [n], right, y + 1, true)],
  ['1', 'same size, gold edge, the name in its category color', plate(false, false)],
  ['2', 'as tall as the tab, the name twice as big in its category color, gold edge', plate(true, false)],
  ['3', 'same size, a solid plate in the category color, dark name', plate(false, true)],
  ['4', 'as tall as the tab, a solid plate in the category color, the name twice as big', plate(true, true)],
]
const c = document.querySelector('canvas')!, g = ctx(c), nav = document.querySelector('nav')!, say = nav.querySelector('span')!, z = zones()
let pick = 0, hot = ''
c.width = W
c.height = H
g.imageSmoothingEnabled = false

const picks = LOOKS.map(([name], i) => {
  const e = nav.appendChild(document.createElement('button'))
  e.textContent = name
  e.onclick = () => show(i)
  return e
})

function show(i: number) {
  pick = i
  picks.forEach((e, k) => e.classList.toggle('on', k === i))
  say.textContent = say.title = `${LOOKS[i][0]}: ${LOOKS[i][1]}. Point at any tab to see its label`
}

c.onmousemove = e => {
  const r = c.getBoundingClientRect()
  hot = z.at((e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height)
}
c.onmouseleave = () => void (hot = '')
const fit = () => pointer(c.getBoundingClientRect().width / W, devicePixelRatio)
addEventListener('resize', fit)
fit()
show(0)

requestAnimationFrame(function loop() {
  const name = hot.startsWith('tab:') ? hot.slice(4) : ON
  z.flip()
  g.drawImage(place().art, 0, 0)
  veil(g, to => {
    tabs(to, z, NAMES.map(n => [n, 9, n === ON ? UI.gold : hot === 'tab:' + n ? UI.border : UI.line]))
    drawer(to, z, ROWS.map((n, i) => ['up:' + i, upgrade(n, false), 0]), [], 0)
  })
  LOOKS[pick][2](g, name, X - 4, tabY(NAMES.indexOf(name)))
  requestAnimationFrame(loop)
})
