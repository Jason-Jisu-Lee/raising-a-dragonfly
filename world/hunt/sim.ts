import { turn } from '../../core/math/angle'
import { instore } from '../../core/save/armed'
import { fall, own } from '../../core/save/save'
import { roster } from '../../core/save/wild'
import { DF } from '../../data/dragonfly/body'
import { AMBUSH, BLEED, CLAMP, DART, EXTRA, FIGHT, LIFE } from '../../data/dragonfly/fight'
import { FLY, REST } from '../../data/dragonfly/flight'
import { HOME } from '../../data/game/map'
import type { Prey } from '../creatures/prey'
import { swarm } from '../creatures/swarm'
import { cut } from './cut'
import { fire } from './fired'
import { brain } from '../dragonfly/brain'
import { flight, type Flight } from '../dragonfly/flight'
import { effects } from '../game/effects'
import type { Perch } from '../place/kit'
import { place, where } from '../place/place'

const STEP = 1 / 60

export type Member = { fly: Flight; cool: number; wind: number; jaw: number; nip: number; snap: boolean; jolt: boolean; mine: boolean; lull: number; held: Prey | null; mark: Prey | null; took: number; side: number; rest: Perch | null; still: boolean; away: boolean; stamina: number; health: number; cap: number; hurt: number; bite: number; act(dt: number, t: number): void; home(): void; die(): void }
type Base = { prey: ReturnType<typeof swarm>; fx: ReturnType<typeof effects>; crew: Member[]; herd: { mark: Prey | null; kills: number; mists: number; clamp: number; fell: boolean; lost: boolean; onward: boolean; safe: boolean; crunch: boolean; idle: boolean; eggs: number[] } }

export function sim(lead?: Base) {
  const fly = flight(HOME.x, HOME.y), crew = lead?.crew ?? []
  const s = {
    fly, roam: brain(fly), prey: lead?.prey ?? swarm(roster(where.stage)), fx: lead?.fx ?? effects(), crew, herd: lead?.herd ?? { mark: null as Prey | null, kills: 0, mists: 0, clamp: 0, fell: false, lost: false, onward: false, safe: false, crunch: false, idle: false, eggs: [] as number[] }, mate: !!lead, led: false, twin: false, wind: 0, gasp: 0, clutch: 0, held: null as Prey | null, mark: null as Prey | null, stamina: 100, low: 0, took: 0, side: -1, lag: [0, 0],
    health: own('health'), cap: own('health'), rest: null as Perch | null, still: false, bite: 0, extra: 0, hold: 0, strike: 0, hurt: 0, away: false, heal: 0,
    aim: null as Prey | null, hand: false, used: false, primed: false, jolt: false, darted: false, ready: false, spent: false, keen: false, miss: 9, boost: 0, cool: 0, jaw: 9, nip: 0, snap: false, tight: 0, clip: 0, lull: 0, riled: false, rage: 0, mine: false, had: null as Prey | null, lift: null as { r: Perch; d: number; h: number } | null,
  }
  const others = () => crew.filter(m => m.fly !== fly)
  const full = (p: Prey) => {
    let n = 0
    for (const m of crew) if (m.fly !== fly && m.held === p) n++
    return n >= (own('pack') ? EXTRA.pack : 1)
  }
  const gap = (o: Perch) => Math.hypot(o.x - fly.x, o.y - fly.y), ahead = (d: number) => [fly.x + Math.cos(fly.ang) * d * DF.scale, fly.y + Math.sin(fly.ang) * d * DF.scale]
  const span = () => s.mark ? Math.hypot(s.mark.x - ahead(DF.headAt)[0], s.mark.y - ahead(DF.headAt)[1]) : 0
  const fit = () => {
    const p = s.mark
    if (!p || span() > DART.far * cut()) return false
    const v = fly.top() * DART.speed, w = fly.veer(), head = DF.headAt * DF.scale, near = FLY.catch * own('reach') * (s.ready ? 1 : DART.sure)
    let { x, y, ang } = fly
    for (let t = 0, end = DART.reach * cut() / DART.speed; t < end; t += STEP) {
      const px = p.x + p.vx * t, py = p.y + p.vy * t, lead = Math.min(FLY.lead, Math.hypot(px - x, py - y) / fly.top())
      ang = turn(ang, Math.atan2(py + p.vy * lead - y, px + p.vx * lead - x), w * STEP)
      x += Math.cos(ang) * v * STEP
      y += Math.sin(ang) * v * STEP
      if (Math.hypot(px + p.vx * STEP - x - Math.cos(ang) * head, py + p.vy * STEP - y - Math.sin(ang) * head) < near) return true
    }
    return false
  }
  const ripe = () => s.herd.clamp > s.prey.now ? [] : crew.filter(m => m.held && (own('auto') ? m.held === s.herd.mark : m.mine))
  const toward = (p: Prey) => Math.atan2(p.y - fly.y, p.x - fly.x), behind = (p: Prey) => Math.cos(p.ang - toward(p)) >= Math.cos(AMBUSH.cone * (1 + own('eyes')) * Math.PI / 180)
  const h = Object.assign(s, {
    gap, ahead, span, fit, behind, toward,
    gripped: full,
    taken: (p: Prey) => full(p) || crew.some(m => m.fly !== fly && m.mark === p && m.held !== p),
    sent() {
      const p = s.herd.mark, free = crew.filter(m => !m.held && !m.away && (!m.rest || m.still)), far = (m: Member) => Math.hypot(m.fly.x - p!.x, m.fly.y - p!.y)
      if (!p || own('pack')) return !!p && free.some(m => m.fly === fly)
      if (crew.some(m => m.held === p)) return false
      return (free.find(m => m.mark === p) ?? free.reduce<Member | null>((a, b) => !a || far(b) < far(a) ? b : a, null))?.fly === fly
    },
    near() {
      const all = place().perches, clear = (room: number) => all.filter(o => !others().some(m => m.rest && Math.hypot(m.rest.x - o.x, m.rest.y - o.y) < room)), wide = s.herd.idle ? clear(REST.room) : [], free = wide.length ? wide : clear(1)
      return (free.length ? free : all).reduce((a, b) => gap(b) < gap(a) ? b : a)
    },
    leave() {
      s.keen ||= fly.perched
      ;[s.rest, s.still, fly.perched] = [null, false, false]
    },
    dart() {
      if (!own('dart') || !s.mark || s.held || s.rest || s.primed) return
      if (s.used || !s.ready) return void ([s.used, s.miss] = [true, 0])
      ;[s.used, s.primed, s.boost, s.cool, s.tight] = [true, true, DART.time, DART.cool, span()]
      fly.speed = fly.top() * DART.speed
    },
    ripe,
    chomp() {
      const one = ripe().sort((a, b) => a.took - b.took)[0]
      if (!one) return false
      one.jaw = 0
      s.herd.clamp = s.prey.now + CLAMP.cool
      return true
    },
    drop() {
      const p = s.held
      s.held = null
      if (p && !crew.some(m => m.held === p)) [p.free, p.bleed] = [FIGHT.free, own('bleed') * BLEED.time], fire('bleed', own('bleed'))
    },
    home() {
      h.drop()
      Object.assign(s, { away: true, mark: null, rest: null, still: false })
      Object.assign(fly, { perched: false, out: true })
    },
    die() {
      h.drop()
      ;[s.mark, s.herd.lost] = [null, true]
      if (crew.length > 1) return void (instore() && s.herd.eggs.push(LIFE.egg - own('egg')), crew.splice(crew.findIndex(m => m.fly === fly), 1))
      s.herd.fell = true
      fall()
    },
  })
  return h
}

export type Sim = ReturnType<typeof sim>
