import { save, store } from '../../core/save/save'
import type { Ctx } from '../../core/screen/canvas'
import { UI } from '../../data/look/palette'
import { sorter } from '../lair/sort'
import { frame } from '../parts/frame'
import { icon } from '../parts/icons'
import { box, panel } from '../parts/panel'
import { text, width } from '../text/text'
import { DX, Y } from './plan'
import type { Zones } from './zones'

const MW = 196, KEEP = 'Keep open'
const tri = (g: Ctx, x: number, y: number, way: number) => [0, 1, 2].forEach(i => (g.fillStyle = UI.text, g.fillRect(way > 0 ? x + i : x + 2 - i, y + i, 1, 5 - 2 * i)))

export function menu(sorts: () => boolean) {
  let open = false, knob = -1, keep = false, px = 0, pick = sorter(0, 0, 0)
  const tall = () => sorts() ? 38 : 22, wide = () => sorts() ? MW : width(KEEP) + 30
  const key = (g: Ctx, z: Zones, id: string, x: number, y: number, hot: string, lit = false) => (z.add(id, x, y, 15, 15), box(g, x, y, 15, 15, lit ? UI.gold : hot === id ? UI.border : UI.line, UI.panel))
  return {
    shown: () => open,
    set: (on: boolean) => void (open = on),
    hover(x: number, y: number) {
      knob = open && sorts() ? pick.at(x, y) : -1
      keep = open && x >= px + 7 && x < px + 26 + width(KEEP) && y >= Y + tall() - 16 && y < Y + tall() - 3
    },
    click() {
      if (keep) return save.keep = !save.keep, store(), false
      if (!pick.live(knob)) return false
      pick.flip(knob)
      return true
    },
    keys(g: Ctx, z: Zones, hot: string, up: boolean, bx: number) {
      const kx = up ? bx - 17 : DX - 15, at = kx - 2 - wide()
      if (px !== at) [px, pick] = [at, sorter(at + 7, at + MW - 7, Y + 5)]
      if (!up) return key(g, z, 'show', kx, Y, hot), tri(g, kx + 6, Y + 5, -1), [kx, Y, 15, 15]
      key(g, z, 'menu', kx, Y, hot, open)
      g.fillStyle = open ? UI.gold : UI.text
      for (const dy of [4, 7, 10]) g.fillRect(kx + 4, Y + dy, 7, 1)
      key(g, z, 'fold', kx, Y + 17, hot)
      tri(g, kx + 6, Y + 22, 1)
      return [kx, Y, 15, 32]
    },
    draw(g: Ctx, z: Zones) {
      if (!open) return
      const h = tall(), w = wide()
      z.add('box', px, Y, w, h)
      panel(g, px, Y, w, h, UI.faint, UI.panel)
      if (sorts()) pick.draw(g, knob)
      frame(g, px + 7, Y + h - 16, 11, 11, keep)
      if (save.keep) icon(g, 'tick', px + 9, Y + h - 13, UI.text)
      text(g, KEEP, px + 22, Y + h - 7, keep ? UI.gold : save.keep ? UI.text : UI.dim)
    },
  }
}
