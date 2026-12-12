import type { Ctx } from '../../core/screen/canvas'
import { UI } from '../../data/look/palette'
import { panel } from '../../ui/parts/panel'
import { text, width } from '../../ui/text/text'
import { ears, fold } from './ears'
import { items, locks, NAMES, wild } from './goods'
import { bar, clip, slide, st, tri, zone, type Pin } from './kit'
import { prey, up, type Look } from './look'
import { FLAT, flat, locks as padlocks } from './rows'
import { slots } from './slots'

const X = 4, Y = 42, PY = Y + 52, PW = 164, PH = 356 - PY, HEAD = 13, HP = 15, RP = FLAT + 1, GAP = 4
type Entry = { y: number; head?: string; id?: string; k?: (on: boolean) => Look; pin?: Pin; lk?: number }

function lay(cx: number) {
  const out: Entry[] = []
  let y = 0
  for (const n of NAMES) {
    out.push({ y, head: n })
    y += HP
    if (st.closed.has(n)) continue
    if (n === 'Prey') wild().forEach((w, i) => (out.push({ y, id: 'prey:' + i, k: on => prey(w, i, on), pin: { x: cx, y: 0, w } }), y += RP))
    else items(n).forEach(it => (out.push({ y, id: 'up:' + it.name, k: on => up(it, on), pin: { x: cx, y: 0, it, table: n === 'Anatomy' } }), y += RP))
    if (n === 'Prey' && locks()) out.push({ y: y + 1, lk: locks() }), y += 19
    y += GAP
  }
  return [out, y - GAP] as const
}

function head(g: Ctx, n: string, x: number, y: number, w: number, hot: string) {
  const on = hot === 'head:' + n, shut = st.closed.has(n)
  g.fillStyle = UI.night
  g.fillRect(x, y, w, HP)
  tri(g, x + 1, y + (shut ? 4 : 5), shut ? 1 : 0, on ? UI.gold : UI.dim)
  text(g, n, x + 9, y + 10, on ? UI.gold : UI.text)
  g.fillStyle = UI.line
  g.fillRect(x + 13 + width(n), y + 6, w - 13 - width(n), 1)
}

export function three(g: Ctx, hot: string) {
  panel(g, X, Y, 144, 48, UI.border, UI.night)
  slots(g, [0, 1, 2, 3].map(i => [X + 6 + i * 34, Y + 6]), hot, (sx, sy, w) => [Math.max(4, sx + (30 - w) / 2), sy + 34])
  const dx = slide(PW + 24), px = X + dx
  if (st.out >= 1) return fold(g, X, PY, hot, 'open')
  const [list, full] = lay(px + PW + 20), ph = Math.min(PH, full + 10), x = px + 5, y = PY + 5, w = PW - 10, h = ph - 10, rw = full > h ? w - 5 : w
  zone('pane', px, PY, PW, ph)
  panel(g, px, PY, PW, ph, UI.border, UI.night)
  st.view = [x, y, w, h, full, RP * 2]
  list.forEach(e => e.head && (st.heads[e.head] = e.y))
  st.top = Math.max(0, Math.min(st.top, full - h))
  clip(g, x, y, w, h, () => {
    for (const e of list) {
      const ey = y + e.y - st.top, on = hot === e.id
      if (ey + RP <= y || ey >= y + h) continue
      if (e.head) zone('head:' + e.head, x, ey, rw, HEAD, y, y + h), head(g, e.head, x, ey, rw, hot)
      if (e.lk) padlocks(g, e.lk, x + 2, ey)
      if (!e.id) continue
      zone(e.id, x, ey, rw, FLAT, y, y + h)
      flat(g, e.k!(on), x, ey, rw, on)
      if (on) st.pin = { ...e.pin!, y: Math.max(ey, y) }
    }
    const heads = list.filter(e => e.head), i = heads.filter(e => e.y <= st.top).length - 1, top = heads[i], next = heads[i + 1]
    if (!top || top.y === st.top) return
    const sy = y + Math.min(0, (next?.y ?? Infinity) - st.top - HEAD - 2)
    zone('head:' + top.head, x, sy, rw, HEAD, y, y + h)
    head(g, top.head!, x, sy, rw, hot)
  })
  bar(g, x + w - 2, y, h, full)
  ears(g, px + PW + 2, PY, hot, 0, 17)
}
