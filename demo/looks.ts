import { save } from '../core/save/save'
import type { Ctx } from '../core/screen/canvas'
import { JAWS } from '../data/dragonfly/jaws'
import { KNOCK } from '../data/dragonfly/fight'
import { BIRD } from '../data/game/bird'
import { GLOW } from '../data/game/hints'
import { UI } from '../data/look/palette'
import { fresh, shown } from '../ui/shop/goal'
import { rebake } from '../world/dragonfly/jaws'
import { input } from '../world/game/input'
import { run } from '../world/game/run'
import { stage1 } from '../world/game/scene'
import { G } from '../world/game/state'

const wait = (ms: number) => new Promise(r => setTimeout(r, ms))
const INK = [...JAWS.ink], LIT = JAWS.lit, SHINE = JAWS.glow, SEE = { ...JAWS.see }, BROWN = [139, 106, 78], BLUE = [90, 110, 138]
let zoom = false

const draw = stage1.draw
stage1.draw = (g: Ctx, t: number) => {
  draw(g, t)
  if (!zoom) return
  const { fly } = run.sim, s = 40, k = 3, x = 8, y = 132
  g.fillStyle = UI.border
  g.fillRect(x - 1, y - 1, s * k + 2, s * k + 2)
  g.imageSmoothingEnabled = false
  g.drawImage(g.canvas, Math.round(fly.x - s / 2), Math.round(fly.y - fly.h * .7 - s / 2), s, s, x, y, s * k, s * k)
}

const rgb = (h: string) => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16))
const hex = (c: number[]) => '#' + c.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('')
const lum = (c: number[]) => (c[0] * .3 + c[1] * .59 + c[2] * .11) / 255

function tone(h: string, k: number, split: boolean) {
  const c = rgb(h), l = lum(c), t = split ? l > .45 ? BROWN : BLUE : BROWN.map((v, i) => (v * 2 + BLUE[i]) / 3), f = l / lum(t)
  return hex(c.map((v, i) => v + (t[i] * f - v) * k))
}

function paint(k: number, split: boolean) {
  JAWS.ink = INK.map(h => k ? tone(h, k, split) : h)
  JAWS.lit = k ? tone(LIT, k, split) : LIT
  JAWS.glow = k ? tone(SHINE, k, split) : SHINE
  JAWS.see = k ? { ...SEE, mouth: Math.max(0, SEE.mouth - .1), rest: SEE.rest - .1 } : { ...SEE }
  rebake()
  console.info('Clamp colors', JAWS.ink.join(' '), 'lit', JAWS.lit, 'glow', JAWS.glow, 'see', JSON.stringify(JAWS.see))
}

async function bite(clamp: boolean) {
  zoom = true
  const s = run.sim, { fly } = s
  s.held = null
  const p = s.prey.list.filter(q => !q.ghost && q.kind === 'fruitfly').reduce((a, q) => Math.hypot(q.x - fly.x, q.y - fly.y) < Math.hypot(a.x - fly.x, a.y - fly.y) ? q : a)
  Object.assign(p, { x: fly.x + Math.cos(fly.ang) * 14, y: fly.y + Math.sin(fly.ang) * 14, tired: 6, fear: 0, pin: 1, hp: clamp ? 200 : p.hp })
  Object.assign(s, { mark: p, hand: true, rest: null, stamina: 100 })
  for (let i = 0; i < 40 && s.held !== p; i++) await wait(50)
  if (!clamp) return
  await wait(700)
  s.herd.clamp = 0
  s.chomp()
}

async function point(look: number) {
  GLOW.look = look
  save.tips = save.tips.filter(t => !t.startsWith('glow:'))
  fresh()
  for (let i = 0; i < 2 && !shown(); i++) {
    input.hover(618, 117)
    input.click(618, 117, 0)
    await wait(200)
  }
  input.hover(300, 200)
  fresh()
}

function bird(look: number) {
  BIRD.look = look
  save.bird = true
  G.bird = BIRD.shadow - .6
}

export const LOOKS: Record<string, () => void> = {
  '1. Yellow fill': () => point(1),
  '2. Yellow outline': () => point(2),
  '3. Row tint': () => point(3),
  '4. Corner brackets': () => point(4),
  '5. Bouncing arrow': () => point(5),
  '1. Jitter': () => (KNOCK.look = 1, bite(false)),
  '2. Side shake': () => (KNOCK.look = 2, bite(false)),
  '3. Knock back': () => (KNOCK.look = 3, bite(false)),
  '4. Dip': () => (KNOCK.look = 4, bite(false)),
  '1. Now': () => (paint(0, false), bite(true)),
  '2. Warm gray': () => (paint(.3, false), bite(true)),
  '3. Blue shade, brown light': () => (paint(.3, true), bite(true)),
  '4. Stronger blue and brown': () => (paint(.5, true), bite(true)),
  '1. Center': () => bird(1),
  '2. Top': () => bird(2),
  '3. Box': () => bird(3),
}
