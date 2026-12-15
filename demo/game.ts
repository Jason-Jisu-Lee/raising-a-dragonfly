import '../core/boot/main'
import { due } from '../core/save/molt'
import { morph, save } from '../core/save/save'
import { canvas } from '../core/screen/display'
import { H, W } from '../data/look/screen'
import { tabY } from '../ui/shop/tabs'
import { lair } from '../world/game/notices'
import { run } from '../world/game/run'
import { G } from '../world/game/state'

const real = performance.now.bind(performance), EVERY = 30000
let ahead = 0, still = 0

performance.now = () => real() + ahead
G.fade = 0

function point(kind: string, x: number, y: number) {
  const r = canvas.getBoundingClientRect()
  canvas.dispatchEvent(new PointerEvent(kind, { clientX: r.left + x * r.width / W, clientY: r.top + y * r.height / H, bubbles: true }))
}
const press = (x: number, y: number) => ['pointermove', 'pointerdown', 'pointerup'].forEach(kind => point(kind, x, y))

const SHOWS: Record<string, () => void> = {
  'New objective'() {
    G.back = -.001
    still = performance.now()
  },
  'Count goes up'() {
    G.back = 9
    save.count = (save.count + 1) % 3
    still = performance.now()
  },
  '30 s reminder'() {
    G.back = 9
    ahead += EVERY - (performance.now() - still) % EVERY - 60
  },
  'In the hunt'() {
    if (lair.shown()) lair.key('Escape')
    for (const i of [1, 2]) press(W - 22, tabY(i) + 13)
    point('pointermove', W / 2, H / 4)
    point('pointerleave', 0, 0)
  },
  'In the Lair'() {
    if (!lair.shown()) lair.open(0)
    lair.key('ArrowDown')
  },
  'Molt now'() {
    morph.t = due()
  },
}

Object.assign(globalThis, {
  show(name: string) {
    run.paused = false
    SHOWS[name]()
  },
})
