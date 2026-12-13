import { sound } from '../../audio/player/sound'
import type { Ctx } from '../../core/screen/canvas'
import { UI } from '../../data/look/palette'
import { note } from '../../ui/parts/note'
import { SPOT } from '../../ui/recall/button'

export type Feel = { hot: boolean; down: boolean; t: number; hit: number }
export type Look = { name: string; says: string; at: (x: number, y: number) => boolean; draw: (g: Ctx, f: Feel) => void }

export const [CX, CY] = SPOT, EDGE = CX + SPOT[2] + 4, LIT = '#ffb35c', DEEP = '#a54d03', MID = '#c76000', PAY = '+16 EP'
export const CHEV = ['.....#.....', '....###....', '...##.##...', '..##...##..', '.##.....##.', '##.......##', '#.........#']
export const now =() => performance.now() / 1000
export const step = (t: number, fps: number) => Math.floor(t * fps)
export const round = (r: number) => (x: number, y: number) => Math.hypot(x - CX, y - CY) < r + 1
export const rect = (x: number, y: number, w: number, h: number) => (a: number, b: number) => a >= x && a < x + w && b >= y && b < y + h

export function art(g: Ctx, rows: string[], ink: Record<string, string>, x: number, y: number, k = 1) {
  rows.forEach((r, j) => [...r].forEach((c, i) => {
    if (!ink[c]) return
    g.fillStyle = ink[c]
    g.fillRect(x + i * k, y + j * k, k, k)
  }))
}

export function solid(g: Ctx, cx: number, cy: number, r: number, col: string) {
  g.fillStyle = col
  for (let j = -r; j <= r; j++) {
    const s = Math.floor(Math.sqrt(r * r + r - j * j))
    g.fillRect(cx - s, cy + j, s * 2 + 1, 1)
  }
}

const rims = new Map<number, number[][]>()
export function ring(g: Ctx, cx: number, cy: number, r: number, col: string) {
  if (!rims.has(r)) {
    const out: number[][] = []
    for (let j = -r - 1; j <= r + 1; j++) for (let i = -r - 1; i <= r + 1; i++) if (Math.abs(Math.hypot(i, j) - r) < .5) out.push([i, j])
    rims.set(r, out)
  }
  g.fillStyle = col
  for (const [i, j] of rims.get(r)!) g.fillRect(cx + i, cy + j, 1, 1)
}

export function burst(g: Ctx, f: Feel, r: number, box?: number[]) {
  if (f.hit >= .3) return
  const n = step(f.hit, 10), d = 3 + n * 3, col = n ? UI.gold : '#fff'
  g.save()
  g.beginPath()
  g.rect(0, 0, EDGE, 360)
  g.clip()
  g.globalAlpha = 1 - n * .3
  if (!box) ring(g, CX, CY, r + d, col)
  else {
    const [x, y, w, h] = [box[0] - d, box[1] - d, box[2] + d * 2, box[3] + d * 2]
    g.fillStyle = col
    g.fillRect(x + 2, y, w - 4, 1)
    g.fillRect(x + 2, y + h - 1, w - 4, 1)
    g.fillRect(x, y + 2, 1, h - 4)
    g.fillRect(x + w - 1, y + 2, 1, h - 4)
    g.fillRect(x + 1, y + 1, 1, 1)
    g.fillRect(x + w - 2, y + 1, 1, 1)
    g.fillRect(x + 1, y + h - 2, 1, 1)
    g.fillRect(x + w - 2, y + h - 2, 1, 1)
  }
  g.restore()
}

export const tip = (g: Ctx, f: Feel, top: number, lines = ['Evolve', PAY]) => f.hot && note(g, lines, 8, top - 4, false, true, undefined, true)

export function live(look: Look) {
  let hot = false, down = false, born = now(), last = -9
  return {
    look,
    hot: () => hot,
    reset: () => void (born = now()),
    move(x: number, y: number) {
      const on = look.at(x, y)
      if (on && !hot) sound('hover')
      hot = on
      if (!on) down = false
    },
    press(x: number, y: number) {
      if (!look.at(x, y)) return
      down = true
      sound('tap')
    },
    release(x: number, y: number) {
      if (down && look.at(x, y)) last = now(), sound('flight')
      down = false
    },
    draw: (g: Ctx) => look.draw(g, { hot, down, t: now() - born, hit: now() - last }),
  }
}
