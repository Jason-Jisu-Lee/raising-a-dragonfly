import { save, store } from '../../core/save/save'
import type { Ctx } from '../../core/screen/canvas'
import { UI } from '../../data/look/palette'
import { sorter } from '../lair/sort'
import { frame } from '../parts/frame'
import { icon } from '../parts/icons'
import { box, panel } from '../parts/panel'
import { text, width } from '../text/text'
import { KX, KY } from './plan'
import type { Zones } from './zones'

const MW = 182, KEEP = 'Keep open', B = 13, E = 6, T = KY + B + 2
const tri = (g: Ctx, x: number, y: number, way: number) => [0, 1, 2].forEach(i => (g.fillStyle = UI.text, g.fillRect(way > 0 ? x + i : x + 2 - i, y + i, 1, 5 - 2 * i)))

export function menu(sorts: () => boolean) {
  let open = false, knob = -1, keep = false, px = 0, pick = sorter(0, 0, 0)
  const tall = () => sorts() ? 34 : 19, wide = () => sorts() ? MW : width(KEEP) + E * 2 + 15
  const key = (g: Ctx, z: Zones, id: string, x: number, hot: string, lit = false) => (z.add(id, x, KY, B, B), box(g, x, KY, B, B, lit ? UI.gold : hot === id ? UI.border : UI.line, UI.panel))
  return {
    shown: () => open,
    set: (on: boolean) => void (open = on),
    hover(x: number, y: number) {
      knob = open && sorts() ? pick.at(x, y) : -1
      keep = open && x >= px + E && x < px + E + 19 + width(KEEP) && y >= T + tall() - 15 && y < T + tall() - 2
    },
    click() {
      if (keep) return save.keep = !save.keep, store(), false
      if (!pick.live(knob)) return false
      pick.flip(knob)
      return true
    },
    keys(g: Ctx, z: Zones, hot: string, up: boolean, shut: boolean) {
      const at = KX + B - wide()
      if (px !== at) [px, pick] = [at, sorter(at + E, at + MW - E, T + 4)]
      key(g, z, shut ? 'show' : 'fold', KX, hot)
      tri(g, KX + 5, KY + 4, shut ? -1 : 1)
      if (!up) return [KX, KY, B, B]
      key(g, z, 'menu', KX - B - 2, hot, open)
      g.fillStyle = open ? UI.gold : UI.text
      for (const dy of [3, 6, 9]) g.fillRect(KX - B + 1, KY + dy, 7, 1)
      return [KX - B - 2, KY, B * 2 + 2, B]
    },
    draw(g: Ctx, z: Zones) {
      if (!open) return
      const h = tall(), w = wide()
      z.add('box', px, T, w, h)
      panel(g, px, T, w, h, UI.faint, UI.panel)
      if (sorts()) pick.draw(g, knob)
      frame(g, px + E, T + h - 15, 11, 11, keep)
      if (save.keep) icon(g, 'tick', px + E + 2, T + h - 12, UI.text)
      text(g, KEEP, px + E + 15, T + h - 6, keep ? UI.gold : save.keep ? UI.text : UI.dim)
    },
  }
}
