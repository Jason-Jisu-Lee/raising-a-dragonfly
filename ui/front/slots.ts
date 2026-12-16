import { slots } from '../../core/save/save'
import type { Ctx } from '../../core/screen/canvas'
import { QUESTS } from '../../data/game/quests'
import { UI } from '../../data/look/palette'
import { H, W } from '../../data/look/screen'
import { hovered } from '../parts/hovered'
import { icon } from '../parts/icons'
import { box } from '../parts/panel'
import { text } from '../text/text'

const BW = 340, RH = 30, GAP = 4, N = slots.length, X = W - BW >> 1, Y = 152, B = 17, BY = Y - B - GAP, two = (n: number) => String(Math.floor(n)).padStart(2, '0')
const played = (s: number) => `Played ${Math.floor(s / 3600)}:${two(s / 60 % 60)}:${two(s % 60)}`

export function slotPick(pick: (i: number) => void, title = '') {
  let shown = false, sel = -1
  const at = (x: number, y: number) => x >= X && x < X + B && y >= BY && y < BY + B ? N : x < X || x >= X + BW ? -1 : slots.findIndex((_, i) => y >= Y + i * (RH + GAP) && y < Y + i * (RH + GAP) + RH)
  const light = (i: number) => (sel = hovered(i, sel)) >= 0
  const run = (i: number) => {
    if (i < 0) return
    shown = false
    if (i < N) pick(i)
  }
  return {
    shown: () => shown,
    open() {
      ;[shown, sel] = [true, -1]
    },
    hover: (x: number, y: number) => light(at(x, y)),
    click: (x: number, y: number) => run(at(x, y)),
    key(k: string) {
      const d = k === 'ArrowDown' || k === 's' ? 1 : k === 'ArrowUp' || k === 'w' ? -1 : 0
      if (d) light(sel < 0 ? d > 0 ? 0 : N - 1 : (sel + d + N) % N)
      else if (k === 'Escape') shown = false
      else if (k === 'Enter' || k === ' ') run(sel)
      return true
    },
    draw(g: Ctx) {
      if (!shown) return
      g.globalAlpha = .55
      g.fillStyle = UI.night
      g.fillRect(0, 0, W, H)
      g.globalAlpha = 1
      text(g, title, W / 2, Y - 10, UI.gold, 'c', UI.panel)
      box(g, X, BY, B, B, sel === N ? UI.gold : UI.line, UI.panel)
      icon(g, 'back', X + 4, BY + 5, sel === N ? UI.gold : UI.text)
      slots.forEach((s, i) => {
        const y = Y + i * (RH + GAP), hot = i === sel, q = QUESTS[s?.quest ?? 0]
        box(g, X, y, BW, RH, hot ? UI.gold : UI.line, UI.panel)
        text(g, String(i + 1), X + 12, y + 19, hot ? UI.gold : UI.dim)
        if (!s?.started) return text(g, 'Empty', X + 34, y + 19, UI.dim)
        text(g, q ? `Objective ${s.quest + 1}: ${q.text}` : 'All objectives complete', X + 34, y + 13, UI.text)
        text(g, played(s.time ?? 0), X + 34, y + 25, UI.dim)
      })
    },
  }
}
