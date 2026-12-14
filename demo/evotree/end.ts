import { clamp } from '../../core/math/clamp'
import { ctx, mk, type Ctx } from '../../core/screen/canvas'
import { UI } from '../../data/look/palette'
import { H, W } from '../../data/look/screen'
import { panel } from '../../ui/parts/panel'
import { text } from '../../ui/text/text'

const HEAD = 'Congratulations!', SAYS = ['You completed the demo.', 'Please wait for further updates.']
const LOOKS: [halves: number, blocks: boolean, rounds: number][] = [[1, false, 2], [2, false, 1], [2, true, 1]]
const SEE = .7, DIM = .3, FADE = 1, BW = 248, BH = 84, BX = W - BW >> 1, BY = H - BH >> 1
const a = ctx(mk(W / 2, H / 2)), b = ctx(mk(W / 2, H / 2)), sheet = ctx(mk(BW, BH))
panel(sheet, 0, 0, BW, BH, UI.border, UI.panel)

function soften(g: Ctx, halves: number, blocks: boolean, rounds: number) {
  let src = g.canvas, w = W, h = H, to = a
  if (rounds > 1) soften(g, halves, blocks, rounds - 1)
  const pass = (nw: number, nh: number, smooth = true) => {
    const out = nw === W ? g : to
    out.imageSmoothingEnabled = smooth
    out.drawImage(src, 0, 0, w, h, 0, 0, nw, nh)
    ;[src, w, h, to] = [out.canvas, nw, nh, to === a ? b : a]
  }
  for (let i = 0; i < halves; i++) pass(w / 2, h / 2)
  if (blocks) pass(W, H, false)
  while (w < W) pass(w * 2, h * 2)
  g.imageSmoothingEnabled = false
}

export function end(g: Ctx, look: number, t: number) {
  soften(g, ...LOOKS[look])
  g.fillStyle = '#000'
  g.globalAlpha = DIM
  g.fillRect(0, 0, W, H)
  g.globalAlpha = SEE
  g.drawImage(sheet.canvas, BX, BY)
  g.globalAlpha = 1
  text(g, HEAD, W / 2, BY + 32, UI.gold, 'c', undefined, 2)
  SAYS.forEach((l, i) => text(g, l, W / 2, BY + 54 + i * 13, UI.text, 'c'))
  g.globalAlpha = clamp(1 - t / FADE)
  g.fillRect(0, 0, W, H)
  g.globalAlpha = 1
}
