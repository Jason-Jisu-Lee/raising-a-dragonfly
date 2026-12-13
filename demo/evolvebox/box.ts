import { sound } from '../../audio/player/sound'
import type { Ctx } from '../../core/screen/canvas'
import { H, W } from '../../data/look/screen'
import { hovered } from '../../ui/parts/hovered'
import { note } from '../../ui/parts/note'
import { side } from '../../ui/parts/side'
import { width } from '../../ui/text/text'
import { compact } from './compact'
import type { Rect } from './kit'
import { facts } from './words'

const RISE = .12, STEPS = 4, LIFT = 8, DIM = .6, now = () => performance.now() / 1000
const SAID = [['Evolve confirmed', 'The Evolution would start now'], ['Cancelled', 'Nothing was reset']]

export function evolveBox() {
  let open = false, since = 0, hot = -1, down = -1, said = -1, rects: Rect[] = []
  const dy = () => LIFT - Math.min(STEPS, Math.floor((now() - since) / RISE * STEPS)) * LIFT / STEPS
  const at = (x: number, y: number) => rects.findIndex(([rx, ry, w, h]) => x >= rx && x < rx + w && y >= ry && y < ry + h)
  const shut = (i: number) => {
    ;[open, said, hot, down] = [false, i, -1, -1]
    sound(i ? 'tap' : 'flight')
  }
  return {
    open: () => open,
    show() {
      ;[open, since, said, hot, down, rects] = [true, now(), -1, -1, -1, []]
    },
    hover(x: number, y: number) {
      if (open) hot = hovered(at(x, y - dy()), hot)
    },
    press(x: number, y: number) {
      if (open) down = at(x, y - dy())
    },
    release(x: number, y: number) {
      if (!open) return
      const i = at(x, y - dy())
      if (i >= 0 && i === down) shut(i)
      down = -1
    },
    key(k: string, up: boolean) {
      if (!open || up) return
      const d = side(k)
      if (d || k === 'ArrowUp' || k === 'ArrowDown') hot = hovered(hot < 0 ? 0 : 1 - hot, hot)
      else if (k === 'Escape') shut(1)
      else if (k === 'Enter') shut(hot < 0 ? 0 : hot)
    },
    draw(g: Ctx) {
      const t = now()
      if (!open) {
        if (said < 0) return
        const w = Math.max(...SAID[said].map(width)) + 10
        return note(g, SAID[said], W - w >> 1, H / 2 - 12, false, false, w)
      }
      g.globalAlpha = DIM * Math.min(1, (t - since) / RISE)
      g.fillStyle = '#000'
      g.fillRect(0, 0, W, H)
      g.globalAlpha = 1
      g.translate(0, dy())
      rects = compact(g, facts(), { hot, down })
      g.setTransform(1, 0, 0, 1, 0, 0)
    },
  }
}
