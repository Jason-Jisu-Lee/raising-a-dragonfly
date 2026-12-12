import type { Ctx } from '../../core/screen/canvas'
import { UI } from '../../data/look/palette'
import { badge } from '../../ui/parts/badge'
import { icon } from '../../ui/parts/icons'
import { text, width } from '../../ui/text/text'
import { LATER, MAIN, MORE, PILLARS } from './shopData'
import { fly, mark, shape } from './shopFly'
import { items, rim, row, shut, zone, type State } from './shopKit'

const TY = 60, TH = 20, TABS = [[24, 76], [104, 72], [180, 72], [256, 72]], PX = 24, PY = TY + TH - 1, PW = 384, PB = 340, SX = 424, SW = 192, SH = 240

export function tabs(g: Ctx, s: State, hot: string, t: number) {
  const p = s.page, lock = shut(s, p), it = PILLARS[p], see = (q: number) => s.open.includes(q) || p === q
  rim(g, PX, PY, PW, PB - PY, UI.line, UI.panel)
  TABS.forEach(([x, w], i) => {
    const q = i - 1, id = `page:${q}`, name = PILLARS[q]?.name ?? MAIN, off = shut(s, q), at = Math.round(x + (w - width(name) - (off ? 10 : 0)) / 2)
    zone(id, x, TY, w, TH)
    rim(g, x, TY, w, TH, UI.line, q === p ? UI.panel : UI.night)
    g.fillStyle = UI.panel
    if (q === p) g.fillRect(x + 1, TY + TH - 1, w - 2, 1)
    if (off) icon(g, 'lock', at, TY + 6, UI.faint)
    text(g, name, at + (off ? 10 : 0), TY + 14, hot === id ? UI.gold : off ? UI.dim : q >= 0 ? UI.rare : q === p ? UI.text : UI.dim)
  })
  if (!s.open.length) {
    text(g, 'Pick one', 216, 51, UI.rare, 'c')
    g.fillStyle = UI.rare
    g.fillRect(104, 54, 224, 1)
    g.fillRect(104, 54, 1, 3)
    g.fillRect(327, 54, 1, 3)
  }
  const top = it ? PY + 30 : PY + 10
  if (it) {
    badge(g, it.art, PX + 10, PY + 9)
    text(g, it.change, PX + 28, PY + 19, UI.rare)
  }
  items(p).forEach((u, i) => row(g, s, u, PX + 10, top + i * 34, PW - 20, hot, lock))
  if (lock && s.open.length) text(g, LATER, PX + 10, PB - 16, UI.foe)
  else if (lock) {
    const id = `pick:${p}`
    zone(id, PX + 10, PB - 32, 110, 20)
    rim(g, PX + 10, PB - 32, 110, 20, hot === id ? UI.gold : UI.line)
    text(g, `Pick ${it.name}`, PX + 65, PB - 18, hot === id ? UI.gold : UI.text, 'c')
    text(g, MORE, PX + 10, PB - 42, UI.dim)
  }
  rim(g, SX, TY, SW, SH, UI.line, UI.panel)
  const f = shape(SX + SW / 2, TY + SH / 2 + 4, see(0), t)
  fly(g, f, t)
  if (lock) text(g, 'Preview', SX + 8, TY + 14, UI.dim)
  if (see(1)) mark(g, PILLARS[1].change, f.wing, TY + SH - 28)
  if (see(2)) mark(g, PILLARS[2].change, f.fang, TY + 24)
}
