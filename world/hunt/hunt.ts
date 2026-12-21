import { turn } from '../../core/math/angle'
import { between } from '../../core/math/between'
import { clamp } from '../../core/math/clamp'
import { own } from '../../core/save/save'
import { DF } from '../../data/dragonfly/body'
import { AUTO, CLAMP, EXTRA, FIGHT, DART, LIFE, WIND } from '../../data/dragonfly/fight'
import { CM, FLY, PACE, STAMINA } from '../../data/dragonfly/flight'
import { PREY } from '../../data/enemies/enemies'
import { MOVES } from '../../data/enemies/moves'
import { HOME } from '../../data/game/map'
import { W } from '../../data/look/screen'
import { place } from '../place/place'
import { scout } from './auto'
import { bleed } from './bleed'
import { eat } from './eat'
import { fire } from './fired'
import { approach, lined } from './line'
import { perch } from './perch'
import { sim, type Sim } from './sim'

export const formed = (n: number) => Math.min(PACE.most, PACE.form * n) * own('form')

export function hunt(lead?: Sim) {
  const s = sim(lead), { fly, prey, fx } = s
  function grab(t: number) {
    const [hx, hy] = s.ahead(DF.headAt), p = s.mark
    if (!p || p.free > 0 || s.gripped(p)) return
    const join = s.crew.some(m => m.held === p)
    if (join ? !lined(s, p) : Math.hypot(p.x - hx, p.y - hy) >= FLY.catch * own('reach')) return
    const fast = fly.top() / CM >= FIGHT.dive, behind = s.behind(p)
    ;[s.held, s.clip, s.bite, s.hold, s.strike, s.extra] = [p, 0, +!s.primed * FIGHT.bite / own('bite'), 0, PREY[p.kind].strike * between(FIGHT.jitter), +fast * own('dive') + +s.primed * DART.bonus + +behind * own('ambush') + +s.keen * own('perch')]
    fire('ambush', behind && own('ambush'))
    fire('perch', s.keen && own('perch'))
    ;[p.rise, p.swing] = [MOVES[PREY[p.kind].shape]?.walk && p.h < 6 ? 0 : 1, 1]
    fly.speed = +!join * Math.min(fly.speed, FIGHT.slide, s.primed ? fly.top() * DART.skid : Infinity)
    s.mine = s.hand
    ;[s.jolt, s.darted, s.used, s.primed, s.boost, s.twin, s.took, s.side] = [s.primed, s.primed, false, false, 0, false, t, join ? s.side : 0]
    if (s.jolt) eat(s, p, 0, t)
    if (s.jolt && !s.held && own('again')) s.cool = 0, fire('again')
  }
  function act(dt: number, t: number) {
    fly.pace = formed(s.crew.length) * CM
    const top = fly.top(), cap = own('health')
    s.bite -= dt
    s.hurt -= dt
    s.boost -= dt
    s.cool -= dt
    s.wind -= dt
    s.lull -= dt
    s.nip -= dt
    const robot = own('auto') || s.mate, wait = robot && !own('quick')
    if (wait && s.had && !s.held && !s.mine) [s.lull, s.mark] = [AUTO.lull, s.hand ? s.mark : null]
    if (s.had && !s.held) s.side = -1
    s.had = s.held
    const open = s.jaw < CLAMP.shut
    s.jaw += dt
    if (own('autoclamp') && s.held && s.nip <= 0 && !open) [s.jaw, s.nip] = [0, CLAMP.cool], fire('autoclamp')
    if (open && s.jaw >= CLAMP.shut && s.held) [s.snap, s.herd.crunch] = [true, s.herd.crunch || !own('autoclamp')]
    s.snap &&= !!s.held
    if (s.boost <= 0 && s.primed) [s.primed, s.used] = [false, false]
    if (s.used && !s.primed && s.miss >= DART.lock) s.used = false
    if (s.primed) s.tight = Math.min(s.tight, s.span())
    s.miss += dt
    if (cap !== s.cap) [s.health, s.cap] = [+(s.health + cap - s.cap).toFixed(2), cap]
    s.heal = s.health < cap ? s.heal + dt : 0
    if (s.heal >= LIFE.mend - own('haste')) [s.heal, s.health] = [0, Math.min(cap, s.health + own('mend'))]
    if (s.herd.mark && !prey.list.includes(s.herd.mark)) s.herd.mark = null
    if (s.led && s.mark !== s.herd.mark) [s.mark, s.hand, s.led] = [null, false, false]
    if (!s.held && s.sent()) [s.mark, s.hand, s.led] = [s.herd.mark, true, true]
    if (s.mark && (!prey.list.includes(s.mark) || !s.hand && s.gripped(s.mark))) s.mark = null
    if (!s.mark) s.hand = false
    if (s.still && (s.hand || !s.herd.idle)) s.leave()
    if (s.herd.idle && !s.held && !s.hand && !s.away && !s.rest) [s.mark, s.rest, s.still] = [null, s.near(), true]
    const auto = robot && !s.herd.idle && !s.hand && !s.away && !s.rest && (!wait || !s.held && s.lull <= 0)
    if (auto && !s.primed) s.mark = scout(s)
    if (s.mark !== s.aim) [s.aim, s.used, s.primed, s.ready, s.side] = [s.mark, false, false, false, s.held ? s.side : -1]
    const shared = !!s.mark && s.gripped(s.mark)
    s.ready = !s.held && !s.rest && !s.away && !shared && s.cool <= 0 && s.fit()
    if (own('autodart') && !s.used && s.ready && fly.reach(...fly.aim(s.mark!)) >= top * DART.speed) s.dart(), fire('autodart', s.primed)
    if (s.away) {
      fly.ang = turn(fly.ang, s.herd.onward ? 0 : Math.PI, FLY.swing * dt)
      fly.seek(s.herd.onward ? W + 99 : -99, fly.y, Math.min(top * FLY.dash, FLY.flee), dt)
    }
    else if (s.held) eat(s, s.held, dt, t)
    else if (s.rest) perch(s, s.rest, dt)
    else if (s.mark && !shared) approach(s, s.mark, top * (s.boost > 0 ? DART.speed : 1), dt)
    else s.roam(dt)
    fly.step(dt, t)
    if (fly.out && !s.away && fly.x >= 0) fly.out = false
    if (fly.perched || s.away) return
    s.stamina = clamp(s.stamina - STAMINA.drain / own('stamina') * (place().wet(fly.x, fly.y) ? 1 - PACE.calm * own('calm') : 1) * dt, s.low, 100)
    if (own('wind') && s.wind <= 0 && s.stamina <= WIND.at && !s.rest) [s.wind, s.gasp] = [WIND.cool, WIND.time]
    if (s.gasp > 0) [s.gasp, s.stamina] = [s.gasp - dt, Math.min(100, s.stamina + WIND.add / WIND.time * dt)]
    if (s.stamina > 0) s.clutch = 0
    if (s.held) {
      fire('grip', s.stamina <= 0 && !s.clutch && own('grip'))
      if (s.stamina > 0 || (s.clutch += dt) < EXTRA.grip * own('grip')) return
      s.drop()
    }
    if (s.rest) return
    if (s.stamina <= 0) [s.mark, s.hand, s.rest, s.spent] = own('auto') || s.mate ? [null, false, s.near(), true] : [s.mark, !!s.mark, s.near(), true]
    else grab(t)
  }
  const h = Object.assign(s, {
    act,
    idle(dt: number, t: number) {
      prey.step(dt, t, [])
      s.crew.forEach((m, i) => {
        m.fly.seek(HOME.x + 18 * i, HOME.y + 22 * i * (i % 2 ? 1 : -1), m.fly.top() * FLY.cruise, dt)
        m.fly.step(dt, t)
      })
      fx.step(dt)
    },
    hover(dt: number, t: number, y: number) {
      Object.assign(fly, { x: HOME.x, y: y + fly.base * .7, speed: 0, perched: false })
      fly.step(dt, t)
    },
    step(dt: number, t: number) {
      prey.step(dt, t, s.crew)
      for (const m of [...s.crew]) m.act(dt, t)
      for (let i = s.herd.eggs.length; i--;) if ((s.herd.eggs[i] -= dt) <= 0 && !s.away) {
        s.herd.eggs.splice(i, 1)
        const f = hunt(s).fly
        Object.assign(f, { x: -FLY.gone, y: HOME.y, ang: 0, out: true, speed: f.top() * FLY.cruise })
      }
      bleed(s, dt, t)
      fx.step(dt)
    },
    flock: () => s.crew.forEach(m => m.home()),
    gone: () => s.crew.every(m => s.herd.onward ? m.fly.x >= W + FLY.gone : m.fly.x <= -FLY.gone),
  })
  s.crew.push(h)
  return h
}
