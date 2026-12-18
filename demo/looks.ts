import { save } from '../core/save/save'
import type { Ctx } from '../core/screen/canvas'
import { KNOCK } from '../data/dragonfly/fight'
import { PREY } from '../data/enemies/enemies'
import { GLOW } from '../data/game/hints'
import { UI } from '../data/look/palette'
import { fresh, shown } from '../ui/shop/goal'
import { input } from '../world/game/input'
import { run } from '../world/game/run'
import { stage1 } from '../world/game/scene'

const wait = (ms: number) => new Promise(r => setTimeout(r, ms))
let zoom = false, mend = 0

const draw = stage1.draw
stage1.draw = (g: Ctx, t: number) => {
  draw(g, t)
  if (!zoom) return
  const { fly } = run.sim, s = 56, k = 3, x = 8, y = 120
  g.fillStyle = UI.border
  g.fillRect(x - 1, y - 1, s * k + 2, s * k + 2)
  g.imageSmoothingEnabled = false
  g.drawImage(g.canvas, Math.round(fly.x - s / 2), Math.round(fly.y - fly.h * .7 - s / 2), s, s, x, y, s * k, s * k)
}

function bite(look: number) {
  KNOCK.look = look
  zoom = true
  const s = run.sim, { fly } = s
  s.held = null
  const p = s.prey.list.filter(q => !q.ghost && q.kind === 'fruitfly').reduce((a, q) => Math.hypot(q.x - fly.x, q.y - fly.y) < Math.hypot(a.x - fly.x, a.y - fly.y) ? q : a)
  PREY.rhinocerosbeetle.power = .1
  Object.assign(p, { kind: 'rhinocerosbeetle', x: fly.x + Math.cos(fly.ang) * 18, y: fly.y + Math.sin(fly.ang) * 18, tired: 6, fear: 0, pin: 1, fights: true })
  Object.assign(s, { mark: p, hand: true, rest: null, stamina: 100 })
  clearInterval(mend)
  mend = setInterval(() => (s.health = s.cap, p.hp = PREY[p.kind].hp), 50)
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

export const LOOKS: Record<string, () => void> = {
  '1. Yellow fill': () => point(1),
  '2. Yellow outline': () => point(2),
  '3. Row tint': () => point(3),
  '4. Corner brackets': () => point(4),
  '5. Bouncing arrow': () => point(5),
  '1. Jitter': () => bite(1),
  '2. Side shake': () => bite(2),
}
