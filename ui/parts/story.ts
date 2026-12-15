import { ctx, mk, type Ctx } from '../../core/screen/canvas'
import { dissolve, veil } from '../../core/draw/dissolve'
import { UI } from '../../data/look/palette'
import { H, W } from '../../data/look/screen'
import { text, width } from '../text/text'

const EDGE = .7, HOLD = 1, DROP = 12, FIT = (W - 48) / 2, READ = (s: string) => .6 + s.length * .045

export type Page = (string | number)[]

function halves(s: string) {
  if (width(s) <= FIT) return [s]
  const words = s.split(' ')
  return words.slice(1).map((_, i) => [words.slice(0, i + 1).join(' '), words.slice(i + 1).join(' ')]).reduce((a, b) => Math.max(...b.map(width)) < Math.max(...a.map(width)) ? b : a)
}

function plan(page: Page, fixed?: number) {
  const lines: [string, number, number][] = []
  let t = 0
  page.forEach((p, i) => {
    if (typeof p === 'number') return
    lines.push([p.trim(), t, p[0] === '\n' ? DROP : 0])
    const next = page[i + 1]
    t += typeof next === 'number' ? next : READ(p)
  })
  return { lines, end: fixed ?? t + HOLD + EDGE }
}

export function story(pages: Page[], done: () => void, lead: number, back: number, fixed?: number | (() => number), cue?: () => void, ahead = 0) {
  const layer = ctx(mk(W, H))
  let t = -1, due = false, told = false, plans: ReturnType<typeof plan>[] = [], starts: number[] = [], END = 0
  const at = () => {
    let i = plans.length - 1
    while (i > 0 && t < starts[i]) i--
    return i
  }
  return {
    on: () => t >= 0,
    begin() {
      ;[t, due, told, plans, starts] = [0, true, false, pages.map(p => plan(p, typeof fixed === 'function' ? fixed() : fixed)), []]
      END = plans.reduce((s, p) => (starts.push(s), s + p.end), lead)
    },
    next() {
      if (t > lead && t < END) t = starts[at() + 1] ?? END
    },
    skip() {
      if (t < END) t = END
    },
    update(dt: number) {
      if (t < 0) return
      t += dt
      if (cue && !told && t >= END - ahead) {
        told = true
        cue()
      }
      if (due && t >= END) {
        due = false
        done()
      }
      if (t >= END + back) t = -1
    },
    draw(g: Ctx) {
      if (t < 0) return
      veil(g, t < lead ? t / lead : t > END ? 1 - (t - END) / back : 1)
      if (t < lead || t >= END) return
      const i = at(), { lines, end } = plans[i], u = t - starts[i]
      lines.forEach(([line, a, low], j) => {
        if (u < a) return
        layer.clearRect(0, 0, W, H)
        const rows = halves(line)
        rows.forEach((row, k) => text(layer, row, W / 2, H / 2 + 14 + low + (j - lines.length / 2 + k - (rows.length - 1) / 2) * 22, UI.text, 'c', undefined, 2))
        dissolve(g, layer.canvas, 0, 0, Math.min(1, (u - a) / EDGE, (end - u) / EDGE))
      })
    },
  }
}
