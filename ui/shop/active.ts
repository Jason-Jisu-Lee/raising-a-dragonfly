import { ctx, mk, type Ctx } from '../../core/screen/canvas'
import { BADGES, INK } from '../../data/look/badges'
import { FOREST, UI } from '../../data/look/palette'
import { text, width } from '../text/text'
import { now } from './plan'

export const SHOW = { icon: 0, slot: 0, crew: 0, on: true, from: 0 }

const RAMP = ['', '#8f7642', UI.gold, '#e3c88a', '#f4e6b8'], POP = .16, LIFT = 6, RUN = 60, TAIL = 30, BEAT = 1.6, GLOW = [0, 1, 2, 3, 3, 2, 1, 0]
const DARK: Record<string, string> = { f: '#a5823f' }
const ART = [
  [],
  ['....ccc....', '....ccc....', '.....c.....', '###..c..###', '.####c####.', '...##t##...', '.####c####.', '###fftff###', '.ffffcffff.', 'ffffftfffff', '.fffffffff.', '...fffff...'],
  ['...###.....', '..###......', '..##.......', '.###.......', '.###.......', '.####.....#', '.#####...##', '..#########', '..########.', '...######..', '.....##....'],
  ['.......####', '.........#.', '........#..', 'bbbbbb.####', 'bbbbbb.....', '...bbb.....', '..bbb......', '.bbb.......', 'bbbbbb.....', 'bbbbbb.....'],
  ['.....#.#...', '...#.#.#.#.', '...#.#.#.#.', '...#.#.#.#.', '...#######.', '.#.#######.', '.#########.', '..########.', '...#######.', '....#####..', '....#####..'],
]
const Z = [['###', '..#', '.#.', '#..', '###'], ['####', '...#', '..#.', '.#..', '####'], ['#####', '...#.', '..#..', '.#...', '#####']], RISE = 8
const made = new Map<string, HTMLCanvasElement>(), age = () => now() - SHOW.from

function sheet(dark: boolean) {
  const key = SHOW.icon + ' ' + dark, hit = made.get(key)
  if (hit) return hit
  const art = SHOW.icon ? ART[SHOW.icon] : BADGES.Standby, c = mk(Math.max(...art.map(r => r.length)), art.length), g = ctx(c)
  art.forEach((row, j) => [...row].forEach((ch, i) => {
    const col = ch === 'f' ? FOREST.cLight : INK[ch]
    if (!col) return
    g.fillStyle = dark ? DARK[ch] ?? UI.panel : col
    g.fillRect(i, j, 1, 1)
  }))
  made.set(key, c)
  return c
}

export function emblem(g: Ctx, x: number, y: number, size: number, k = 2, dark = false) {
  const c = sheet(dark)
  g.imageSmoothingEnabled = false
  g.drawImage(c, x + Math.round((size - c.width * k) / 2), y + Math.round((size - c.height * k) / 2), c.width * k, c.height * k)
}

function solid(g: Ctx, x: number, y: number, n: number, col: string) {
  g.fillStyle = col
  g.fillRect(x + 1, y, n - 2, n)
  g.fillRect(x, y + 1, n, n - 2)
}

function ring(g: Ctx, x: number, y: number, n: number, col: string, w = 1) {
  g.fillStyle = col
  g.fillRect(x, y, n, w)
  g.fillRect(x, y + n - w, n, w)
  g.fillRect(x, y + w, w, n - w * 2)
  g.fillRect(x + n - w, y + w, w, n - w * 2)
}

function filled(g: Ctx, x: number, y: number, n: number) {
  solid(g, x - 1, y - 1, n + 2, RAMP[4])
  solid(g, x, y, n, RAMP[2])
  g.fillStyle = RAMP[3]
  g.fillRect(x + 1, y, n - 2, 2)
  g.fillStyle = RAMP[1]
  g.fillRect(x + 1, y + n - 2, n - 2, 2)
}

function runner(g: Ctx, x: number, y: number, n: number) {
  solid(g, x - 1, y - 1, n + 2, UI.panel)
  ring(g, x - 1, y - 1, n + 2, RAMP[1], 2)
  const all = n * 4, head = Math.floor(age() * RUN)
  for (let r = 0; r < 4; r += 2) for (let i = TAIL; i--;) {
    const at = ((head + r * n - i) % all + all) % all, side = at / n | 0, d = at % n
    g.fillStyle = RAMP[4 - (i / 10 | 0)]
    g.fillRect(x - 1 + [d, n, n - d, 0][side], y - 1 + [0, d, n, n - d][side], 2, 2)
  }
}

function pulse(g: Ctx, x: number, y: number, n: number) {
  const s = GLOW[Math.floor(age() / BEAT * GLOW.length) % GLOW.length]
  g.globalAlpha = .25 + s * .15
  solid(g, x - 2, y - 2, n + 4, RAMP[3])
  g.globalAlpha = 1
  solid(g, x - 1, y - 1, n + 2, RAMP[4])
  solid(g, x + 1, y + 1, n - 2, UI.panel)
  for (let i = 0; i < 1 + s; i++) {
    g.globalAlpha = .8 - i * .2
    ring(g, x + 1 + i, y + 1 + i, n - 2 - i * 2, RAMP[2])
  }
  g.globalAlpha = 1
}

function raised(g: Ctx, x: number, y: number, n: number) {
  const w = width('On') + 8, l = x + Math.round((n - w) / 2)
  solid(g, x - 1, y - 1, n + 2, RAMP[4])
  solid(g, x + 1, y + 1, n - 2, UI.panel)
  g.fillStyle = RAMP[2]
  g.fillRect(x, y + n - 1, n, 3)
  g.fillStyle = RAMP[1]
  g.fillRect(x, y + n + 2, n, LIFT - 3)
  g.fillStyle = RAMP[4]
  g.fillRect(l, y - 11, w, 11)
  g.fillRect(l + 1, y - 12, w - 2, 1)
  text(g, 'On', x + n / 2, y - 2, UI.panel, 'c')
}

const DRAW = [null, filled, runner, pulse, raised]

export function lit(g: Ctx, x: number, y0: number, n: number) {
  const y = y0 - (SHOW.slot === 4 ? Math.min(LIFT, Math.ceil(age() / .1 * LIFT)) : 0)
  DRAW[SHOW.slot]?.(g, x, y, n)
  emblem(g, x, y, n, 2, SHOW.slot === 1)
  if (age() < POP) solid(g, x - 1, y - 1, n + 2, '#fff')
  return y
}

function zed(g: Ctx, x: number, y: number, art: string[]) {
  for (const edge of [1, 0]) art.forEach((row, j) => [...row].forEach((c, i) => {
    if (c !== '#') return
    g.fillStyle = edge ? UI.panel : UI.text
    g.fillRect(x + i - edge, y + j - edge, 1 + edge * 2, 1 + edge * 2)
  }))
}

export function snooze(g: Ctx, x: number, y: number, seed: number) {
  if (SHOW.crew === 1) for (let i = 0; i < 2; i++) {
    const s = Math.floor((now() / 2.4 + seed * .37 + i / 2) % 1 * RISE)
    if (s < RISE - 1) zed(g, x + 9 + s, y - 4 - s * 2, Z[Math.min(2, s / 2 | 0)])
  }
  if (SHOW.crew !== 2) return
  solid(g, x - 8, y - 43, 17, RAMP[4])
  solid(g, x - 7, y - 42, 15, UI.panel)
  emblem(g, x - 8, y - 43, 17, 1)
}

export function banner(g: Ctx, x: number, y: number) {
  const w = width('Standby') + 12
  g.fillStyle = RAMP[2]
  g.fillRect(x, y - 13, w, 13)
  g.fillStyle = RAMP[4]
  g.fillRect(x + 1, y - 14, w - 2, 1)
  text(g, 'Standby', x + 6, y - 3, UI.panel)
}
