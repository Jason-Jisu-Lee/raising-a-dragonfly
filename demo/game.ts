import '../core/boot/main'
import { save } from '../core/save/save'
import { canvas } from '../core/screen/display'
import { TRY } from '../data/game/demo'
import { H, W } from '../data/look/screen'
import { nearest } from '../ui/hint/hint'
import { age } from '../ui/hint/life'
import { tabY } from '../ui/shop/tabs'
import { attack } from '../world/game/notices'
import { restart, run } from '../world/game/run'
import { G } from '../world/game/state'

G.fade = 0
TRY.arrows = true

function point(kind: string, x: number, y: number) {
  const r = canvas.getBoundingClientRect()
  canvas.dispatchEvent(new PointerEvent(kind, { clientX: r.left + x * r.width / W, clientY: r.top + y * r.height / H, bubbles: true }))
}
const press = (x: number, y: number) => ['pointermove', 'pointerdown', 'pointerup'].forEach(kind => point(kind, x, y))

function first(look: number) {
  Object.assign(save, { caught: {}, tips: [], quest: 0, count: 0, blood: 0 })
  restart(false, true)
  for (let i = 240; i--;) run.sim.step(1 / 60, G.clock += 1 / 60)
  age(9)
  TRY.train = look
}

const SHOWS: Record<string, () => void> = {
  '1. Spotlight': () => first(1),
  '2. Dialog box': () => first(2),
  '3. Spotlight and box': () => first(3),
  'Chase message'() {
    first(0)
    attack(nearest(run.sim))
  },
  'In the hunt'() {
    for (const i of [1, 2]) press(W - 22, tabY(i) + 13)
    point('pointermove', W / 2, H / 4)
    point('pointerleave', 0, 0)
  },
  'Hover box'() {
    point('pointermove', W - 40, H - 11)
  },
}

Object.assign(globalThis, {
  show(name: string) {
    run.paused = false
    SHOWS[name]()
  },
})
