import { save } from '../../core/save/save'
import type { Ctx } from '../../core/screen/canvas'
import { UI } from '../../data/look/palette'
import { sorter } from '../../ui/lair/sort'
import { frame } from '../../ui/parts/frame'
import { icon } from '../../ui/parts/icons'
import { box, panel } from '../../ui/parts/panel'
import { text, width } from '../../ui/text/text'
import { st, tri, zone } from './kit'

const MW = 196, MH = 38, KEEP = 'Keep open', spot = [0, 0]
const pick = () => sorter(spot[0] + 7, spot[0] + MW - 7, spot[1] + 5)
const keep = () => st.mx >= spot[0] + 7 && st.mx < spot[0] + 26 + width(KEEP) && st.my >= spot[1] + MH - 16 && st.my < spot[1] + MH - 3

export function fold(g: Ctx, x: number, y: number, hot: string, id = 'fold') {
  zone(id, x, y, 15, 15)
  box(g, x, y, 15, 15, hot === id ? UI.border : UI.line, UI.panel)
  tri(g, x + 6, y + 5, id === 'fold' ? -1 : 1)
}

export function ears(g: Ctx, x: number, y: number, hot: string, fx: number, fy: number) {
  zone('menu', x, y, 15, 15)
  box(g, x, y, 15, 15, st.menu ? UI.gold : hot === 'menu' ? UI.border : UI.line, UI.panel)
  g.fillStyle = st.menu ? UI.gold : UI.text
  for (const dy of [4, 7, 10]) g.fillRect(x + 4, y + dy, 7, 1)
  fold(g, x + fx, y + fy, hot)
  if (!st.menu) return
  ;[spot[0], spot[1]] = [x + fx + 17, y]
  zone('box', spot[0], spot[1], MW, MH)
  st.later.push(to => {
    const p = pick(), knob = hot === 'box' ? p.at(st.mx, st.my) : -1, lit = hot === 'box' && keep()
    panel(to, spot[0], spot[1], MW, MH, UI.faint, UI.panel)
    p.draw(to, knob)
    frame(to, spot[0] + 7, spot[1] + MH - 16, 11, 11, lit)
    if (save.keep) icon(to, 'tick', spot[0] + 9, spot[1] + MH - 13, UI.text)
    text(to, KEEP, spot[0] + 22, spot[1] + MH - 7, lit ? UI.gold : save.keep ? UI.text : UI.dim)
  })
}

export function choose() {
  const p = pick(), k = p.at(st.mx, st.my)
  if (p.live(k)) p.flip(k)
  else if (keep()) save.keep = !save.keep
}
