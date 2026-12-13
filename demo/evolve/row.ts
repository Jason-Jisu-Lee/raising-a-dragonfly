import { ctx, mk, type Ctx } from '../../core/screen/canvas'
import { BADGES } from '../../data/look/badges'
import { UI } from '../../data/look/palette'
import { H, VEIL, W } from '../../data/look/screen'
import { badge } from '../../ui/parts/badge'
import { box, panel } from '../../ui/parts/panel'
import { SPOT } from '../../ui/recall/button'
import { PAD } from '../../ui/shop/plan'
import { tiny } from '../../ui/text/tiny'
import { place } from '../../world/place/place'

const NAMES = ['Clamp', 'Nectar Mist'], SLOTS = 4, SIZE = 30, STEP = SIZE + 2, WIDE = PAD * 2 + SLOTS * STEP - 2, TALL = PAD * 2 + SIZE, X = SPOT[0] + SPOT[2] + 4, TOP = SPOT[1] + SPOT[3] - 2 - SIZE - PAD, Y = TOP + PAD
const K = [22 / 13, 2], ends = (a: number[], k: number) => Math.round(SIZE / 2 - k * (Math.min(...a) + Math.max(...a) + 1) / 2), MID = NAMES.map((n, i) => [ends(BADGES[n].flatMap(r => [...r].flatMap((c, i) => c === '.' ? [] : [i])), K[i]), ends(BADGES[n].flatMap((r, j) => /[^.]/.test(r) ? [j] : []), K[i])])
let made: HTMLCanvasElement | null = null

function bake() {
  const c = mk(W, H), g = ctx(c)
  panel(g, X, TOP, WIDE, TALL, UI.border, UI.night)
  for (let i = 0; i < SLOTS; i++) {
    const x = X + PAD + i * STEP, on = i < 2
    box(g, x, Y, SIZE, SIZE, on ? UI.border : UI.line, UI.panel)
    if (on) badge(g, NAMES[i], x + MID[i][0], Y + MID[i][1], K[i])
    g.fillStyle = UI.night
    g.fillRect(x + 1, Y + 1, 6, 8)
    tiny(g, String(i + 1), x + 2, Y + 2, on ? UI.text : UI.dim)
  }
  return c
}

export function corner(g: Ctx) {
  g.drawImage(place().art, 0, 0)
  g.globalAlpha = VEIL
  g.drawImage(made ??= bake(), 0, 0)
  g.globalAlpha = 1
}
