import { ctx, mk, type Ctx } from '../../core/screen/canvas'
import { UI } from '../../data/look/palette'
import { H, W } from '../../data/look/screen'
import { keyed } from '../text/keyed'
import { sum as total, type Part } from '../text/sum'
import { text, width } from '../text/text'
import { wrap } from '../text/wrap'
import { harm } from './harm'
import { pearl } from './icons'
import { panel } from './panel'

export type Details = { name: string; col: string; about: string; harm?: string; rows: [string, string, string?, Part[]?, string?][]; skills: [string, string][] }

export const ORB_ROW = '*'
const DW = 200, IN = 12, SEE = .84, GAP = 12, MIN = 150, ROOM = 23, APART = 22, sheet = ctx(mk(DW, H)), lines = (s: string, w: number) => s.split('. ').flatMap(l => wrap(l, w))

function tip(g: Ctx, lines: string[], x: number, y: number) {
  const w = Math.max(...lines.map(width)) + 10, left = Math.round(Math.min(x, W - w - 2)), top = Math.round(y)
  panel(g, left, top, w, lines.length * 11 + 7, UI.faint, UI.panel)
  lines.forEach((l, i) => keyed(g, l, left + 5, top + 12 + i * 11, UI.text))
}

export function details(g: Ctx, d: Details, at: (tall: number, wide: number) => number[], mx: number, my: number, see = SEE) {
  const about = d.about ? lines(d.about, DW - IN * 2) : [], words: [string, string, number, number][] = [], title = width(d.name) * 2 + IN + ROOM <= DW ? width(d.name) * 2 : width(d.name)
  const w = Math.min(DW, Math.max(MIN, title + ROOM + IN, IN * 2 + Math.max(0, ...about.map(width), Math.max(0, ...d.rows.map(([n]) => n === ORB_ROW ? 8 : width(n))) + APART + Math.max(0, ...d.rows.map(r => width(r[1]))), Math.min(DW - IN * 2, d.skills.reduce((s, [n]) => s + width(n) + GAP, -GAP)))))
  let wx = 0, wy = 0
  for (const [n, say] of d.skills) {
    if (wx && wx + width(n) > w - IN * 2) [wx, wy] = [0, wy + GAP]
    words.push([n, say, wx, wy])
    wx += width(n) + GAP
  }
  const tall = 62 + about.length * 11 + d.rows.length * 12 + (words.length ? 28 + wy : 0), [x, top] = at(tall, w)
  sheet.clearRect(0, 0, DW, H)
  panel(sheet, 0, 0, w, tall, UI.border, UI.panel)
  g.globalAlpha = see
  g.drawImage(sheet.canvas, 0, 0, w, tall, x, top, w, tall)
  g.globalAlpha = 1
  const big = width(d.name) * 2 <= w - IN - ROOM
  text(g, d.name, x + IN, top + (big ? 24 : 21), d.col, undefined, undefined, big ? 2 : 1)
  let y = top + 43, hover: [string[], number, number] | null = null
  const rule = () => {
    g.fillStyle = UI.line
    g.fillRect(x + IN, y - 6, w - IN * 2, 1)
    y += 8
  }
  for (const line of about) text(g, line, x + IN, (y += 11) - 11, UI.text)
  y += 6
  rule()
  d.rows.forEach(([n, v, say, split, col], i) => {
    const ry = y + i * 12, on = mx >= x + IN && mx < x + w - IN && my >= ry - 9 && my < ry + 3, sum = !!split && on && mx >= x + w - IN - width(v) - 2, hot = !!say && on && !sum
    if (hot) hover = [[say], mx + 6, my + 8]
    if (n === ORB_ROW) pearl(g, x + IN + 3, ry - 4)
    else if (n === d.harm) harm(g, n, x + IN, ry, w - IN * 2, hot)
    else text(g, n, x + IN, ry, hot ? UI.accent : UI.text)
    if (sum) total(g, split!, x + w - IN, ry)
    else text(g, v, x + w - IN, ry, col ?? UI.text, 'r')
  })
  y += d.rows.length * 12 + 2
  if (words.length) {
    y += 6
    rule()
    for (const [n, say, ox, oy] of words) {
      const sx = x + IN + ox, sy = y + oy, hot = mx >= sx - 2 && mx < sx + width(n) + 2 && my >= sy - 9 && my < sy + 3
      text(g, n, sx, sy, hot ? UI.text : UI.gold)
      if (hot) hover = [lines(say, 150), sx - 5, sy + 6]
    }
  }
  if (hover) tip(g, ...hover)
  return [x, top, tall, w]
}
