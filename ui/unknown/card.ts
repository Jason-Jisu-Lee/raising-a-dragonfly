import { clamp } from '../../core/math/clamp'
import { ctx, mk, type Ctx } from '../../core/screen/canvas'
import { UNKNOWN as U } from '../../data/game/unknown'
import { UI } from '../../data/look/palette'
import { H, W } from '../../data/look/screen'
import { strange } from '../../world/unknown/look'
import { hovered } from '../parts/hovered'
import { box } from '../parts/panel'
import { FIVE } from '../shop/skills'
import { text, width } from '../text/text'

const CW = Math.max(260, Math.max(...U.lines.map(width)) + 24 & ~1), CH = 154 + U.lines.length * 12, CX = W - CW >> 1, CY = H - CH >> 1, BW = 54, BH = 15, BX = W - BW >> 1, BY = CY + CH - 22, ZW = 120, ZH = 56, ZX = W - ZW >> 1, ZY = CY + 26, GUARD = 300, FADE = 300
const shade = ctx(mk(W, H))
let hole = -1

function sheet(g: Ctx) {
  const a = g.globalAlpha
  g.globalAlpha = .9 * a
  g.fillStyle = UI.panel
  g.fillRect(CX + 2, CY, CW - 4, CH)
  for (const i of [0, 1]) for (const e of [CX + i, CX + CW - 1 - i]) g.fillRect(e, CY + 2 - i, 1, CH - 4 + 2 * i)
  g.globalAlpha = a
  g.fillStyle = UI.dim
  g.fillRect(CX + 1, CY, CW - 2, 1)
}

export function beingCard(done: () => void) {
  let open = false, since = 0, sel = -1
  const on = (x: number, y: number) => x >= BX && x < BX + BW && y >= BY && y < BY + BH
  const close = () => void (performance.now() - since > GUARD && (open = false, done()))
  return {
    shown: () => open,
    open: () => void ([open, since, sel] = [true, performance.now(), -1]),
    hover: (x: number, y: number) => (sel = hovered(on(x, y) ? 0 : -1, sel)) >= 0,
    click: (x: number, y: number) => void (on(x, y) && close()),
    key: (k: string) => ((k === 'Enter' || k === ' ' || k === 'Escape') && close(), true),
    draw(g: Ctx) {
      if (!open) return
      const now = performance.now(), a = clamp((now - since) / FADE)
      g.globalAlpha = .72 * a
      const [fx, fy, fw, fh] = FIVE()
      if (fx !== hole) hole = fx, shade.fillStyle = UI.night, shade.fillRect(0, 0, W, H), shade.clearRect(fx, fy, fw, fh)
      g.drawImage(shade.canvas, 0, 0)
      g.globalAlpha = a
      sheet(g)
      text(g, U.title, W / 2, CY + 16, UI.foe, 'c')
      box(g, ZX, ZY, ZW, ZH, UI.line, UI.night)
      g.save()
      g.beginPath()
      g.rect(ZX + 1, ZY + 1, ZW - 2, ZH - 2)
      g.clip()
      strange(g, W / 2, ZY + ZH / 2, now / 1000)
      g.restore()
      U.lines.forEach((l, i) => text(g, l, W / 2, ZY + ZH + 16 + i * 12, UI.text, 'c'))
      U.how.forEach((l, i) => text(g, l, W / 2, ZY + ZH + 22 + (U.lines.length + i) * 12, UI.gold, 'c'))
      const col = sel === 0 ? UI.border : UI.line
      box(g, BX, BY, BW, BH, col, col)
      text(g, U.ok, W / 2, BY + 11, sel === 0 ? UI.panel : UI.text, 'c')
      g.globalAlpha = 1
    },
  }
}
