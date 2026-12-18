import { clamp } from '../../core/math/clamp'
import { num, short } from '../../core/math/num'
import { between } from '../../core/math/between'
import { boon } from '../../core/save/boon'
import { grow, own, progress, save } from '../../core/save/save'
import { prize } from '../../core/save/trophy'
import { DF } from '../../data/dragonfly/body'
import { BLEED, CLAMP, EXTRA, FIGHT, FRENZY, KNOCK, PAY, ROOM } from '../../data/dragonfly/fight'
import { FLY, STAMINA } from '../../data/dragonfly/flight'
import { PREY } from '../../data/enemies/enemies'
import { SWING } from '../../data/enemies/moves'
import { GHOST } from '../../data/game/ghost'
import { MIST } from '../../data/game/mist'
import { RARE } from '../../data/game/rare'
import { FOREST as C, ORB, UI } from '../../data/look/palette'
import { H, W } from '../../data/look/screen'
import { ease } from '../creatures/blow'
import { reach } from '../creatures/draw'
import { top } from '../creatures/ghost'
import type { Prey } from '../creatures/prey'
import { fire } from './fired'
import { biters, hold } from './line'
import type { Sim } from './sim'

export const ring = (s: Sim, h: Prey) => 1 + +(s.crew.filter(m => m.held === h).length >= EXTRA.pack) * own('ring') * EXTRA.ring

export function slay(s: Sim, h: Prey, t: number, x: number, y: number, bit = true, clean = false, over = false) {
  const { fx, crew, herd } = s, k = PREY[h.kind]
  if (bit) {
    fire('fuel', own('fuel'))
    fire('rush', own('rush') && s.health < s.cap)
    s.stamina = Math.min(100, s.stamina + own('fuel') * STAMINA.drain / own('stamina'))
    s.rage = t + own('frenzy') * FRENZY.time
    s.health = Math.min(s.cap, s.health + own('rush'))
  }
  const tenth = own('tenth') && ++herd.kills % EXTRA.tenth === 0
  const gain = prize(h.kind), rot = !bit || h.bleed > 0
  save.tally[h.kind] = (save.tally[h.kind] ?? 0) + 1
  const pay = +((k.blood * (1 + own('greed') + gain) * (h.gold ? own('rich') : 1) + own('bounty') + +clean * own('clean')) * (tenth ? PAY.tenth + own('tenth') : 1) * PAY.scavenge ** (+rot * own('scavenge')) * PAY.overkill ** (+over * own('overkill')) * (h.mist ? MIST.pay : 1) * (h.ghost ? GHOST.pay : 1) * (h.rare?.pay ?? 1) * boon() * PAY.wanted ** (+(h === herd.mark) * own('wanted'))).toFixed(2)
  save.blood += pay
  save.earned += pay
  save.haul += pay
  save.best = Math.max(save.best, save.haul)
  save.caught[h.kind] = (save.caught[h.kind] ?? 0) + 1
  if (save.caught[h.kind] === 1) grow()
  fx.hit(x, y, '+' + short(Math.round(pay)), ORB['#'])
  progress(h.kind)
  if (h.rare === RARE.kinds[0] && h.kind === RARE.first) progress('giant')
  if (h.rare) save.slain[RARE.kinds.indexOf(h.rare)] = (save.slain[RARE.kinds.indexOf(h.rare)] ?? 0) + 1, fx.hit(x, y - 12, 'x' + h.rare.gift, h.rare.ink)
  if (bit && s.darted) progress('dart')
  s.prey.kill(h, t)
  crew.forEach(m => {
    if (m.held === h) m.held = null
    if (m.mark === h) m.mark = null
  })
  if (h === herd.mark) herd.mark = null
}

export function eat(s: Sim, h: Prey, dt: number, t: number) {
  const { fly, fx, crew, herd } = s, k = PREY[h.kind], [mx, my] = s.ahead(DF.mouth + reach(h) / DF.scale), mult = +(h === herd.mark) * own('lead') * EXTRA.mark + ring(s, h), clip = Math.min(EXTRA.clip, s.clip + 1 >> 1) * own('clip'), sixth = +(s.clip === EXTRA.sixth - 1) * own('sixth') * (EXTRA.sixth - 1), hit = Math.max(0, k.power * (h.rare?.power ?? 1) - own('armor'))
  const strike = () => {
    if (herd.safe) return false
    const miss = Math.random() < own('dodge'), lost = miss ? 0 : hit
    s.riled = true
    s.health -= lost
    if (lost && s.hurt <= FIGHT.flash - KNOCK.cool) s.hurt = FIGHT.flash
    fx.hit(fly.x, fly.y - fly.h * .7 - 16, miss ? 'Miss' : lost ? '-' + num(lost) : '0', lost ? C.pink : UI.text)
    return s.health <= 0
  }
  const up = ease(h.rise ?? 1), wind = SWING.hit * SWING.time
  fly.seek(fly.x, fly.y, 0, dt, SWING.low + (FLY.height - SWING.low) * up)
  const pack = biters(s, h), j = pack.findIndex(m => m.fly === fly)
  if (j < 1) {
    const sy = fly.y - fly.h * .7, pull = Math.min(1, dt * ROOM.pull)
    fly.x += (clamp(fly.x, ROOM.side, W - ROOM.side) - fly.x) * pull
    fly.y += (clamp(sy, ROOM.top, H - ROOM.low) - sy) * pull
    Object.assign(h, { x: mx, y: my, vx: Math.cos(fly.ang) * fly.speed, vy: Math.sin(fly.ang) * fly.speed, h: fly.h * up, ang: fly.ang + (k.power ? Math.PI : 0), rise: Math.min(1, (h.rise ?? 1) + dt / SWING.rise), swing: Math.min(1, (h.swing ?? 1) + dt / SWING.time) })
  } else hold(s, h, pack[0], dt, t)
  if (j < 1 && k.power && h.fights && up >= 1) {
    if (k.sting ? h.struck && !h.spent && h.swing! >= SWING.hit : (s.strike -= dt) <= 0) {
      [s.strike, h.spent] = [k.strike * between(FIGHT.jitter), true]
      if (strike()) return s.die()
    } else if (!k.sting && h.swing! >= 1 && s.strike <= wind) [h.swing, h.side] = [0, -(h.side ?? 1)]
  }
  if (k.grip && (s.hold += dt) > k.grip) {
    fire('bleed', own('bleed'))
    Object.assign(h, { free: FIGHT.free, bleed: own('bleed') * BLEED.time, fear: k.wind, tired: k.wind + k.tire, ang: fly.ang + (Math.random() - .5) * 2 })
    crew.forEach(m => m.held === h && (m.held = null))
    return
  }
  if (t < s.rage) s.bite -= dt * (FRENZY.speed - 1)
  const snap = s.snap
  if (snap) [s.snap, s.bite, s.extra] = [false, 0, s.extra + CLAMP.bonus]
  if (s.bite > 0) return
  const vex = +s.riled * own('counter'), bite = (own('power') * (1 + s.extra + sixth + vex) + clip) * mult, step = own('clip') > 0 && s.clip % 2 === 1 && s.clip < 2 * EXTRA.clip, base = own('power') * mult, math = !snap && (s.extra > 0 || step || sixth > 0 || vex > 0) && bite > base ? num(base) + '+' + num(bite - base) : ''
  s.twin = !s.twin && Math.random() < own('twice')
  fire('twice', s.twin)
  fire('counter', vex)
  fire('sixth', sixth)
  fire('clip', step)
  s.bite = s.twin ? EXTRA.twice : s.bite + FIGHT.bite / own('bite')
  s.extra = 0
  s.keen = s.riled = false
  s.clip++
  const whole = h.hp >= top(h)
  h.hp -= bite
  h.flash = .1
  if (!snap && !s.jolt) [h.knock, h.kick] = [KNOCK.time, fly.ang]
  fx.hit(mx, my - fly.h * .7 - 10, num(bite), UI.text, math)
  if (k.power && h.fights && k.sting && !h.struck && h.hp > 0 && h.hp <= k.sting) [h.struck, h.swing] = [true, 0]
  if (h.wings && h.hp <= 0) {
    fx.shed(mx, my, fly.h, k.wing)
    h.wings = false
  }
  if (h.hp <= 0) slay(s, h, t, mx, my - fly.h * .7 - 20, true, whole, bite > top(h))
}
