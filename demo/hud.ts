import { ctx, mk, type Ctx } from '../core/screen/canvas'
import { PREY } from '../data/enemies/enemies'
import { UI } from '../data/look/palette'
import { H, W } from '../data/look/screen'
import { badge } from '../ui/parts/badge'
import { sweep } from '../ui/parts/disc'
import { icon, orb } from '../ui/parts/icons'
import { box, panel } from '../ui/parts/panel'
import { recallButton } from '../ui/recall/button'
import { text, width } from '../ui/text/text'
import { tiny } from '../ui/text/tiny'
import { drawPrey } from '../world/creatures/draw'
import type { Prey } from '../world/creatures/prey'
import { place } from '../world/place/place'

const X = 90, TY = 304, BY = 318, SEE = .8, SLOT = 30, GAP = 4, COOL = 3, LOOP = 4
const CARDS: [string, string, number][] = [['Prey cards: 1 the prey drawn at game size', 'cards', 1], ['Prey cards: 2 the prey drawn twice as big', 'cards', 2]]
const SLOTS: [string, string, number][] = [['Ability slots: 1 only the slot panel is see-through', 'slots', 1], ['Ability slots: 2 the slot panel and the Lair button are see-through', 'slots', 2], ['Ability slots: 3 the slot panel, the Lair button and the whole shop bar are see-through', 'slots', 3]]
const home = recallButton(() => {}, () => {}), big = ctx(mk(26, 26)), one = ctx(mk(13, 13)), bug = ctx(mk(40, 40))
const layer = () => ctx(mk(W, H))

const trims = new Map<string, HTMLCanvasElement>()
function trim(kind: string) {
  if (trims.has(kind)) return trims.get(kind)!
  const p = PREY[kind as Prey['kind']], h = 8
  bug.clearRect(0, 0, 40, 40)
  drawPrey(bug, { kind, x: 20, y: 20 + h * .7, h, ang: -Math.PI / 2, hp: p.hp, wings: true, flash: 0, seed: .3 } as Prey, 0)
  const d = bug.getImageData(0, 0, 40, 40).data, on = (i: number) => d[i * 4 + 3] > 0, px = [...Array(1600).keys()].filter(on)
  const x0 = Math.min(...px.map(i => i % 40)), x1 = Math.max(...px.map(i => i % 40)), y0 = Math.min(...px.map(i => i / 40 | 0)), y1 = Math.max(...px.map(i => i / 40 | 0)), c = mk(x1 - x0 + 1, y1 - y0 + 1)
  ctx(c).drawImage(bug.canvas, -x0, -y0)
  trims.set(kind, c)
  return c
}

function critter(g: Ctx, kind: string, cx: number, cy: number, k: number) {
  const c = trim(kind), s = Math.max(1, Math.min(k, Math.floor(24 / c.height)))
  g.imageSmoothingEnabled = false
  g.drawImage(c, Math.round(cx - c.width * s / 2), Math.round(cy - c.height * s / 2), c.width * s, c.height * s)
}

function card(g: Ctx, x: number, y: number, kind: string, k: number, price: string, on: boolean) {
  const cw = 14 * k + (price ? 26 : 14)
  box(g, x, y, cw, 30, on ? UI.gold : UI.line, UI.panel)
  critter(g, kind, price ? x + 7 * k + 5 : x + cw / 2, y + 15, k)
  if (price) text(g, price, x + cw - 5, y + 19, on ? UI.text : UI.dim, 'r'), orb(g, x + cw - 10 - width(price), y + 15, on ? '' : UI.dim)
  return cw
}

function slot(g: Ctx, x: number, y: number, key: string, name: string, part: number) {
  box(g, x, y, SLOT, SLOT, name ? UI.border : UI.line, UI.panel)
  if (name) {
    one.clearRect(0, 0, 13, 13)
    badge(one, name, 0, 0)
    big.clearRect(0, 0, 26, 26)
    big.imageSmoothingEnabled = false
    big.drawImage(one.canvas, 0, 0, 26, 26)
    g.globalAlpha = part ? .45 : 1
    g.drawImage(big.canvas, x + 2, y + 2)
    g.globalAlpha = 1
    if (part) sweep(g, x + 15, y + 15, 14, 1, UI.text, 1 - part, false)
  }
  g.fillStyle = UI.night
  g.fillRect(x + 1, y + 1, 6, 8)
  tiny(g, key, x + 2, y + 2, name && !part ? UI.text : UI.dim)
}

function bar(g: Ctx) {
  box(g, X, TY, width('Prey') + 10, 15, UI.gold, UI.panel)
  text(g, 'Prey', X + 5, TY + 11, UI.gold)
  panel(g, X, BY, 146, 48, UI.border, UI.night)
  for (const [i, name, price] of [[0, 'Moth', 'Free'], [1, 'Mayfly', '25']] as const) {
    const cx = X + 4 + i * 64, cw = 62
    box(g, cx, BY + 6, cw, 30, i ? UI.line : UI.gold, UI.panel)
    text(g, name, cx + 5, BY + 17, i ? UI.dim : UI.text)
    text(g, price, cx + cw - 5, BY + 31, i ? UI.dim : UI.text, 'r')
    if (price !== 'Free') orb(g, cx + cw - 10 - width(price), BY + 27, UI.dim)
  }
  return X + 146
}

function scene(g: Ctx, kind: string, n: number, t: number) {
  g.drawImage(place().art, 0, 0)
  if (kind === 'cards') {
    const bg = layer()
    box(bg, X, TY, width('Prey') + 10, 15, UI.gold, UI.panel)
    text(bg, 'Prey', X + 5, TY + 11, UI.gold)
    panel(bg, X, BY, 6 + (14 * n + 26) + 2 + (14 * n + 14) + 2 + 20 * 2 + 6, 48, UI.border, UI.night)
    let x = X + 4
    x += card(bg, x, BY + 6, 'moth', n, '', true) + 2
    x += card(bg, x, BY + 6, 'mayfly', n, '25', false) + 2
    for (let i = 0; i < 2; i++, x += 22) box(bg, x, BY + 6, 20, 30, UI.line, UI.panel), icon(bg, 'lock', x + 7, BY + 17, UI.faint)
    home.draw(bg, 0)
    return g.drawImage(bg.canvas, 0, 0)
  }
  const [lair, shop, acts] = [layer(), layer(), layer()], part = t % LOOP < COOL ? 1 - (t % LOOP) / COOL : 0
  home.draw(lair, 0)
  const end = bar(shop), px = end + 6, wide = 4 * SLOT + 3 * GAP + 12
  panel(acts, px, BY, wide, 48, UI.border, UI.night)
  ;[['1', 'Clamp', part], ['2', 'Nectar Mist', 0], ['3', '', 0], ['4', '', 0]].forEach(([key, name, p], i) => slot(acts, px + 6 + i * (SLOT + GAP), BY + 6, key as string, name as string, p as number))
  for (const [c, a] of [[lair, n >= 2 ? SEE : 1], [shop, n >= 3 ? SEE : 1], [acts, SEE]] as const) g.globalAlpha = a, g.drawImage(c.canvas, 0, 0)
  g.globalAlpha = 1
}

const main = document.querySelector('main')!, frame = ctx(mk(W, H))
const views = [...CARDS.map(o => [...o, 84, 300, 200, 58, 3] as const), ...SLOTS.map(o => [...o, 0, 298, 460, 60, 2] as const)].map(([title, kind, n, cx, cy, cw, ch, k]) => {
  const sec = main.appendChild(document.createElement('section')), g = ctx(mk(cw * k, ch * k))
  sec.appendChild(document.createElement('h2')).textContent = title
  sec.appendChild(g.canvas)
  g.imageSmoothingEnabled = false
  return { kind, n, crop: [cx, cy, cw, ch], k, g }
})
requestAnimationFrame(function loop(now) {
  for (const v of views) {
    scene(frame, v.kind, v.n, now / 1000)
    v.g.drawImage(frame.canvas, v.crop[0], v.crop[1], v.crop[2], v.crop[3], 0, 0, v.crop[2] * v.k, v.crop[3] * v.k)
  }
  requestAnimationFrame(loop)
})
