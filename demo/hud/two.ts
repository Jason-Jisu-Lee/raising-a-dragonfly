import type { Ctx } from '../../core/screen/canvas'
import { UI } from '../../data/look/palette'
import { H, W } from '../../data/look/screen'
import { badge } from '../../ui/parts/badge'
import { critter } from '../../ui/parts/critter'
import { note } from '../../ui/parts/note'
import { box, panel } from '../../ui/parts/panel'
import { ears, fold } from './ears'
import { NAMES } from './goods'
import { clip, slide, st, zone } from './kit'
import { fit, list } from './list'
import { slots } from './slots'

const X = 4, Y = 42, SW = 42, TH = NAMES.length * 24 + 10, DX = X + SW + 2, DW = 134, AY = 212
const ART: Record<string, string> = { Anatomy: 'Sharp Jaws', Instinct: 'Dart', Swarm: 'Dragonfly', Appetite: 'Siphon', Wildlife: 'Ghost Prey' }

function art(g: Ctx, n: string, x: number, y: number) {
  if (ART[n]) return badge(g, ART[n], x - 6, y - 6)
  const c = critter('butterfly')
  g.drawImage(c, x - (c.width >> 1), y - (c.height >> 1))
}

export function two(g: Ctx, hot: string) {
  const dx = slide(DW + 4), dh = fit(356 - Y)
  if (st.out < 1) clip(g, DX, 0, W, H, () => {
    zone('pane', DX + dx, Y, DW, dh)
    panel(g, DX + dx, Y, DW, dh, UI.border, UI.night)
    list(g, DX + dx + 5, Y + 5, DW - 10, dh - 10, hot, DX + DW + 20 + dx)
    ears(g, DX + dx + DW + 2, Y, hot, 0, 17)
  })
  else fold(g, DX, Y, hot, 'show')
  zone('pane', X, Y, SW, TH)
  panel(g, X, Y, SW, TH, UI.border, UI.night)
  NAMES.forEach((n, i) => {
    const x = X + 6, y = Y + 6 + i * 24, on = n === st.tab && !st.shut, over = hot === 'tab:' + n
    zone('tab:' + n, x, y, 30, 22)
    box(g, x, y, 30, 22, on ? UI.gold : over ? UI.border : UI.line, UI.panel)
    art(g, n, x + 15, y + 11)
    if (over) st.later.push(to => note(to, [n], X + SW + 4, y + 2))
  })
  panel(g, X, AY, SW, 356 - AY, UI.border, UI.night)
  slots(g, [0, 1, 2, 3].map(i => [X + 6, AY + 6 + i * 34]), hot, (_, sy) => [X + SW + 4, sy])
}
