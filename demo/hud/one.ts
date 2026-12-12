import type { Ctx } from '../../core/screen/canvas'
import { UI } from '../../data/look/palette'
import { box, panel } from '../../ui/parts/panel'
import { text } from '../../ui/text/text'
import { ears, fold } from './ears'
import { NAMES } from './goods'
import { slide, st, zone } from './kit'
import { fit, list } from './list'
import { slots } from './slots'

const X = 4, Y = 42, PW = 160, TW = 52, TH = 15, BY = Y + 34, SY = 308

export function one(g: Ctx, hot: string) {
  const dx = slide(PW + 24), x = X + dx, bh = fit(SY - 4 - BY)
  if (st.out < 1) {
    NAMES.forEach((n, i) => {
      const tx = x + i % 3 * (TW + 2), ty = Y + (i / 3 | 0) * (TH + 1), on = n === st.tab, over = hot === 'tab:' + n
      zone('tab:' + n, tx, ty, TW, TH)
      box(g, tx, ty, TW, TH, on ? UI.gold : over ? UI.border : UI.line, UI.panel)
      text(g, n, tx + TW / 2, ty + 11, on ? UI.gold : over ? UI.text : UI.dim, 'c')
    })
    zone('pane', x, BY, PW, bh)
    panel(g, x, BY, PW, bh, UI.border, UI.night)
    list(g, x + 5, BY + 5, PW - 10, bh - 10, hot, x + PW + 20)
    ears(g, x + PW + 2, Y, hot, 0, 17)
  } else fold(g, X, Y, hot, 'open')
  panel(g, X, SY, 144, 48, UI.border, UI.night)
  slots(g, [0, 1, 2, 3].map(i => [X + 6 + i * 34, SY + 6]), hot, (sx, sy, w) => [Math.max(4, sx + (30 - w) / 2), sy - 44])
}
