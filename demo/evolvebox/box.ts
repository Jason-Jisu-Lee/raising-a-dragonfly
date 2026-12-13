import { sound } from '../../audio/player/sound'
import type { Ctx } from '../../core/screen/canvas'
import { H, W } from '../../data/look/screen'
import { hovered } from '../../ui/parts/hovered'
import { note } from '../../ui/parts/note'
import { side } from '../../ui/parts/side'
import { width } from '../../ui/text/text'
import { classic } from './classic'
import { compact } from './compact'
import { conversion } from './conversion'
import type { Rect } from './kit'
import { ledger } from './ledger'
import { ringed } from './ringed'
import { warning } from './warning'
import { facts } from './words'

const STYLES = [conversion, warning, compact, ledger, ringed], RISE = .12, STEPS = 4, LIFT = 8, HOLD = 1, DIM = .6, now = () => performance.now() / 1000
const SAID = [['Evolve confirmed', 'The Evolution would start now'], ['Cancelled', 'Nothing was reset']]

export function evolveBox() {
  let style = 0, open = false, since = 0, hot = -1, down = -1, held = -1, said = -1, rects: Rect[] = []
  const dy = () => LIFT - Math.min(STEPS, Math.floor((now() - since) / RISE * STEPS)) * LIFT / STEPS
  const at = (x: number, y: number) => rects.findIndex(([rx, ry, w, h]) => x >= rx && x < rx + w && y >= ry && y < ry + h)
  const hold = () => style === 5
  const shut = (i: number) => {
    ;[open, said, hot, down, held] = [false, i, -1, -1, -1]
    sound(i ? 'tap' : 'flight')
  }
  const old = classic(shut)
  const act = (i: number) => hold() && !i ? held < 0 && (held = now()) : shut(i)
  return {
    open: () => open,
    show(n = style) {
      ;[style, open, since, said, hot, down, held, rects] = [n, true, now(), -1, -1, -1, -1, []]
      if (!style) old.open()
    },
    hover(x: number, y: number) {
      if (!open) return
      if (!style) return old.hover(x, y - dy())
      const i = at(x, y - dy())
      if (held >= 0 && down === 0 && i) held = -1, down = -1
      hot = hovered(i, hot)
    },
    press(x: number, y: number) {
      if (!open) return
      if (!style) return old.click(x, y - dy())
      down = at(x, y - dy())
      if (hold() && !down) act(0)
    },
    release(x: number, y: number) {
      if (!open || !style) return
      const i = at(x, y - dy())
      if (i >= 0 && i === down && !(hold() && !i)) act(i)
      down = held = -1
    },
    key(k: string, up: boolean) {
      if (!open) return
      if (!style) return up || old.key(k)
      const d = side(k), i = hot < 0 ? 0 : hot
      if (up) return k === 'Enter' && hold() && (held = -1)
      if (d) hot = hovered(hot < 0 ? d > 0 ? 0 : 1 : (hot + d + 2) % 2, hot)
      else if (k === 'Escape') act(1)
      else if (k === 'Enter') act(i)
    },
    draw(g: Ctx) {
      const t = now()
      if (held >= 0 && t - held >= HOLD) shut(0)
      if (!open) {
        if (said < 0) return
        const w = Math.max(...SAID[said].map(width)) + 10
        return note(g, SAID[said], W - w >> 1, H / 2 - 12, false, false, w)
      }
      g.globalAlpha = DIM * Math.min(1, (t - since) / RISE)
      g.fillStyle = '#000'
      g.fillRect(0, 0, W, H)
      g.globalAlpha = 1
      if (!style) return old.draw(g, dy())
      g.translate(0, dy())
      rects = STYLES[style - 1](g, facts(), { hot, down, fill: hold() ? held < 0 ? 0 : Math.min(1, (t - held) / HOLD) : 1, t })
      g.setTransform(1, 0, 0, 1, 0, 0)
    },
  }
}
