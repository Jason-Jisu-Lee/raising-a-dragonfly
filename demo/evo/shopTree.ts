import type { Ctx } from '../../core/screen/canvas'
import { UI } from '../../data/look/palette'
import { badge } from '../../ui/parts/badge'
import { icon } from '../../ui/parts/icons'
import { text, width } from '../../ui/text/text'
import { wrap } from '../../ui/text/wrap'
import { ALL, LATER, MAIN, MAX, MORE, PILLARS } from './shopData'
import { fly, mark, shape } from './shopFly'
import { act, cost, items, jolt, price, rim, shut, zone, type State } from './shopKit'

const RX = 84, RY = 184, SPINE = 148, HX = 160, HW = 68, NX = 240, NP = 38, ROWS = [88, 152, 216, 280], DX = 476, DW = 140, DY = 60, DH = 240

export function tree(g: Ctx, s: State, hot: string, t: number) {
  const see = (p: number) => s.open.includes(p) || hot === `pick:${p}`, f = shape(RX, RY, see(0), t)
  fly(g, f, t)
  if (see(1)) mark(g, PILLARS[1].change, f.wing, 270, 24)
  if (see(2)) mark(g, PILLARS[2].change, f.fang, 104, 24)
  g.fillStyle = UI.dim
  g.fillRect(RX + 56, RY, SPINE - RX - 56, 1)
  g.fillRect(SPINE, ROWS[0], 1, ROWS[3] - ROWS[0] + 1)
  ROWS.forEach((y, r) => {
    const p = r - 1, id = act(s, p), lock = shut(s, p), list = items(p), it = PILLARS[p], lit = hot === id && !id.startsWith('later')
    g.fillStyle = lit ? UI.gold : lock ? UI.line : p < 0 ? UI.dim : UI.rare
    g.fillRect(SPINE, y, HX - SPINE, 1)
    g.fillRect(HX + HW, y, NX + (list.length - 1) * NP - HX - HW, 1)
    zone(id, HX, y - 12, HW, 24)
    rim(g, HX, y - 12, HW, 24, lit ? UI.gold : s.page === p && s.open.length && !lock ? UI.rare : UI.line)
    if (lock) icon(g, 'lock', HX + 7 + jolt(s, id), y - 4, jolt(s, id) ? UI.text : UI.faint)
    text(g, it?.name ?? MAIN, HX + (lock ? 19 : 8), y + 4, lit ? UI.gold : lock ? s.open.length ? UI.dim : UI.text : it ? UI.rare : UI.text)
    list.forEach((u, j) => {
      const [name, , art] = u, nid = (lock ? 'nope:' : 'buy:') + name, x = NX + j * NP + (lock ? jolt(s, nid) : 0), n = s.lv[name] ?? 0, ok = !lock && cost(s, u)
      zone(nid, x, y - 15, 30, 30)
      rim(g, x, y - 15, 30, 30, hot === nid && ok ? UI.gold : n ? UI.dim : UI.line)
      g.globalAlpha = lock ? .3 : 1
      badge(g, art, x + 2, y - 13, 2)
      g.globalAlpha = 1
      if (n) text(g, String(n), x + 27, y + 13, UI.text, 'r', UI.night)
    })
  })
  info(g, s, hot)
}

function info(g: Ctx, s: State, hot: string) {
  const [k, v] = hot.split(':'), up = ALL.find(u => u[0] === v), q = /^(pick|page|later)$/.test(k) ? +v : s.page, it = PILLARS[q], x = DX + 8, wide = DW - 16
  rim(g, DX, DY, DW, DH, UI.line, UI.panel)
  if (up) {
    const [name, says, , c] = up, n = s.lv[name] ?? 0, from = PILLARS.findIndex(p => p.items.includes(up))
    text(g, name, x, DY + 18, UI.gold)
    if (n) text(g, `${n}/${MAX}`, x + width(name) + 5, DY + 18, UI.dim)
    wrap(says, wide).forEach((l, i) => text(g, l, x, DY + 34 + i * 11, UI.text))
    if (k === 'nope') wrap(s.open.length ? LATER : `Pick ${PILLARS[from].name} first`, wide).forEach((l, i) => text(g, l, x, DY + DH - 12 - i * 11, UI.foe))
    else if (n < MAX) price(g, c, x + 8 + width(String(c)), DY + DH - 12, s.ep >= c)
    return
  }
  if (!s.open.length && k !== 'pick') {
    text(g, 'Pick one', x, DY + 24, UI.rare, undefined, undefined, 2)
    return wrap(MORE, wide).forEach((l, i) => text(g, l, x, DY + 42 + i * 11, UI.dim))
  }
  text(g, it?.name ?? MAIN, x, DY + 24, it ? UI.rare : UI.text, undefined, undefined, 2)
  text(g, it?.change ?? 'For every run', x, DY + 42, UI.text)
  if (k === 'pick') wrap(MORE, wide).forEach((l, i) => text(g, l, x, DY + 58 + i * 11, UI.dim))
}
