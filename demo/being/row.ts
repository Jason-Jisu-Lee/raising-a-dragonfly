import { shake } from '../../core/math/shake'
import type { Ctx } from '../../core/screen/canvas'
import { BADGES } from '../../data/look/badges'
import { UI } from '../../data/look/palette'
import { badge } from '../../ui/parts/badge'
import { sweep } from '../../ui/parts/disc'
import { note } from '../../ui/parts/note'
import { box, panel } from '../../ui/parts/panel'
import { SPOT } from '../../ui/recall/button'
import { PAD } from '../../ui/shop/plan'
import { tiny } from '../../ui/text/tiny'
import { retreatIcon } from './icon'
import { SAY } from './words'

const NAMES = ['Clamp', 'Nectar Mist'], SIZE = 30, STEP = SIZE + 2, X = SPOT[0] + SPOT[2] + 4, TOP = SPOT[1] + SPOT[3] - 2 - SIZE - PAD, Y = TOP + PAD, FLASH = .15
const K = [22 / 13, 2], ends = (a: number[], k: number) => Math.round(SIZE / 2 - k * (Math.min(...a) + Math.max(...a) + 1) / 2), MID = NAMES.map((n, i) => [ends(BADGES[n].flatMap(r => [...r].flatMap((c, i) => c === '.' ? [] : [i])), K[i]), ends(BADGES[n].flatMap((r, j) => /[^.]/.test(r) ? [j] : []), K[i])])
const left = (i: number) => X + PAD + i * STEP

export const SLOT = [left(4), Y, SIZE, SIZE], FIVE = [left(4) + SIZE / 2, Y + SIZE / 2]
export const slotAt = (n: number, x: number, y: number) => {
  const i = Math.floor((x - X - PAD) / STEP)
  return y >= Y && y < Y + SIZE && i >= 0 && i < n && x - left(i) < SIZE ? i : -1
}

export function row(g: Ctx, n: number, hot: number, no: number[], part: number, lit: number, off: boolean, now: number) {
  panel(g, X, TOP, PAD * 2 + n * STEP - 2, PAD * 2 + SIZE, UI.border, UI.night)
  for (let i = 0; i < n; i++) {
    const x = left(i) + shake(now - (no[i] ?? -9), .24), five = i === 4, on = i < 2 || five && !off
    box(g, x, Y, SIZE, SIZE, five && part > 0 ? UI.gold : !on ? UI.line : hot === i ? UI.text : UI.border, UI.panel)
    if (i < 2) badge(g, NAMES[i], x + MID[i][0], Y + MID[i][1], K[i])
    if (five) {
      g.globalAlpha = off ? .45 : 1
      retreatIcon(g, x + SIZE / 2, Y + SIZE / 2)
      g.globalAlpha = 1
      if (part > 0) sweep(g, x + SIZE / 2, Y + SIZE / 2, SIZE / 2 - 1, part, UI.text, 0, false)
      if (lit < FLASH) sweep(g, x + SIZE / 2, Y + SIZE / 2, SIZE / 2 - 1, 1, '#fff', 0, false)
    }
    g.fillStyle = UI.night
    g.fillRect(x + 1, Y + 1, 6, 8)
    tiny(g, String(i + 1), x + 2, Y + 2, on ? UI.text : UI.dim)
  }
}

export const rowTip = (g: Ctx, hot: number) => hot === 4 && note(g, SAY.tip, left(4), TOP - 3, false, true, undefined, true)
