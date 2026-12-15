import { clamp } from '../../core/math/clamp'
import { ctx, mk, type Ctx } from '../../core/screen/canvas'
import { DEMO } from '../../data/game/demo'
import { UI } from '../../data/look/palette'
import { H, W } from '../../data/look/screen'
import { button, type Rect } from '../evolve/kit'
import { panel } from '../parts/panel'
import { text, width } from '../text/text'

const HEAD = 'Congratulations!', ROUNDS = 2, SEE = .7, DIM = .3, BW = Math.max(248, ...DEMO.end.map(l => width(l) + 32)), BH = 120, BX = W - BW >> 1, BY = H - BH >> 1, KW = 84, KH = 19, GAP = 12
const half = ctx(mk(W / 2, H / 2)), sheet = ctx(mk(BW, BH)), keys: Rect[] = DEMO.picks.map((_, i) => [(W - 2 * KW - GAP >> 1) + i * (KW + GAP), BY + BH - KH - 11, KW, KH])
panel(sheet, 0, 0, BW, BH, UI.border, UI.panel)

export const FADE = 1
export const pick = (x: number, y: number) => keys.findIndex(([kx, ky, w, h]) => x >= kx && x < kx + w && y >= ky && y < ky + h)

export function end(g: Ctx, t: number, hot: number) {
  half.imageSmoothingEnabled = g.imageSmoothingEnabled = true
  for (let i = ROUNDS; i--;) half.drawImage(g.canvas, 0, 0, W / 2, H / 2), g.drawImage(half.canvas, 0, 0, W, H)
  g.imageSmoothingEnabled = false
  g.fillStyle = '#000'
  g.globalAlpha = DIM
  g.fillRect(0, 0, W, H)
  g.globalAlpha = SEE
  g.drawImage(sheet.canvas, BX, BY)
  g.globalAlpha = 1
  text(g, HEAD, W / 2, BY + 30, UI.gold, 'c', undefined, 2)
  DEMO.end.forEach((l, i) => text(g, l, W / 2, BY + 50 + i * 13, UI.text, 'c'))
  DEMO.picks.forEach((l, i) => button(g, keys[i], l, i > 0, +(i === hot)))
  g.fillStyle = '#000'
  g.globalAlpha = clamp(1 - t / FADE)
  g.fillRect(0, 0, W, H)
  g.globalAlpha = 1
}
