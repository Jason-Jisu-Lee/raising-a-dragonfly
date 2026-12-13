import { sound } from '../../audio/player/sound'
import { shake } from '../../core/math/shake'
import { afford, save } from '../../core/save/save'
import type { Ctx } from '../../core/screen/canvas'
import { EVOLVE as E } from '../../data/game/evolve'
import { H, W } from '../../data/look/screen'
import { hovered } from '../parts/hovered'
import { side } from '../parts/side'
import type { Rect } from './kit'
import { sheet } from './sheet'

const RISE = .12, STEPS = 4, LIFT = 8, DIM = .6, now = () => performance.now() / 1000

export function evolveBox(go: () => void) {
  let open = false, since = 0, hot = -1, down = -1, no = -9, rects: Rect[] = []
  const dy = () => LIFT - Math.min(STEPS, Math.floor((now() - since) / RISE * STEPS)) * LIFT / STEPS
  const at = (x: number, y: number) => rects.findIndex(([rx, ry, w, h]) => x >= rx && x < rx + w && y >= ry && y < ry + h)
  const shut = (i: number) => {
    down = -1
    if (i) return void (open = false, sound('tap'))
    if (!afford(E.cost)) return void (no = now(), sound('tired'))
    open = false
    sound('flight')
    save.blood -= E.cost
    go()
  }
  return {
    shown: () => open,
    open() {
      ;[open, since, hot, down] = [true, now(), -1, -1]
    },
    hover(x: number, y: number) {
      return (hot = hovered(at(x, y - dy()), hot)) >= 0
    },
    click(x: number, y: number) {
      down = at(x, y - dy())
    },
    lift() {
      if (open && down >= 0 && down === hot) shut(down)
      down = -1
    },
    key(k: string) {
      if (side(k) || k === 'ArrowUp' || k === 'ArrowDown') hot = hovered(hot < 0 ? 0 : 1 - hot, hot)
      else if (k === 'Escape') shut(1)
      else if (k === 'Enter') shut(hot < 0 ? 0 : hot)
      return true
    },
    draw(g: Ctx) {
      if (!open) return
      g.globalAlpha = DIM * Math.min(1, (now() - since) / RISE)
      g.fillStyle = '#000'
      g.fillRect(0, 0, W, H)
      g.globalAlpha = 1
      g.save()
      g.translate(0, dy())
      rects = sheet(g, { hot, down, jolt: shake(now() - no, .24) })
      g.restore()
    },
  }
}
