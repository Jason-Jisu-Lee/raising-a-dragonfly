import '../core/boot/main'
import { canvas } from '../core/screen/display'
import { TRY } from '../data/game/demo'
import { H, W } from '../data/look/screen'
import { tabY } from '../ui/shop/tabs'
import { run } from '../world/game/run'
import { G } from '../world/game/state'

G.fade = 0
TRY.arrows = true

function point(kind: string, x: number, y: number) {
  const r = canvas.getBoundingClientRect()
  canvas.dispatchEvent(new PointerEvent(kind, { clientX: r.left + x * r.width / W, clientY: r.top + y * r.height / H, bubbles: true }))
}
const press = (x: number, y: number) => ['pointermove', 'pointerdown', 'pointerup'].forEach(kind => point(kind, x, y))

const SHOWS: Record<string, () => void> = {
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
