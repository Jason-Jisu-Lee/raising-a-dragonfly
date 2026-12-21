import { own, save } from '../../core/save/save'
import { PREY, type Kind } from '../../data/enemies/enemies'
import { between } from '../../core/math/between'
import { CARRY, RETURN } from '../../data/game/map'
import { GHOST } from '../../data/game/ghost'
import { MIST } from '../../data/game/mist'
import { RARE, type Rare } from '../../data/game/rare'
import { H, W } from '../../data/look/screen'
import { haunt } from './ghost'
import { heal } from './heal'
import { move } from './move'
import { place, where } from '../place/place'
import { errand, type Prey } from './prey'
import { size, tally } from './rare'

const FAR = { x: -999, y: -999 }

type Mist = { x: number; y: number; from: number; until: number }

export function swarm(kinds: Kind[]) {
  const R = Math.random, list: Prey[] = [], due: { kind: Kind; at: number }[] = [], have = new Set<Kind>()
  let now = 0, mist: Mist | null = null, next = -1, haunted = -1, wish = -1
  const open = () => [...have].sort((a, b) => PREY[b].unlock - PREY[a].unlock).slice(0, 2).filter(k => !list.some(q => q.kind === k && q.rare))
  const crowd = ([x, y]: number[]) => list.filter(p => p.gx === x && p.gy === y).length
  const add = (kind: Kind, edge: boolean, plain = false) => {
    const k = PREY[kind], side = R() * 4 | 0, u = R(), rare = !plain && wish >= 0 && open().includes(kind) ? RARE.kinds[wish] : undefined
    if (rare) [save.luck[wish], wish] = [0, -1]
    const p: Prey = { kind, x: 0, y: 0, h: k.h, ang: R() * 6.283, hp: k.hp * (rare?.hp ?? 1), mend: 0, calm: 0, fights: !!k.power && R() < (k.odds || 1), struck: false, wings: true, gold: !rare && R() < own('gold'), flash: 0, seed: R(), age: edge ? 0 : 9, gx: 0, gy: 0, wait: 0, fear: 0, tired: 0, free: 0, bleed: 0, vx: 0, vy: 0, stray: list.filter(q => q.kind === kind && q.stray).length < k.roam, rare }
    errand(p)
    if (k.zone === 'swarm') [p.gx, p.gy] = place().swarms.reduce((a, b) => crowd(b) < crowd(a) ? b : a)
    if (edge) [p.x, p.y] = [side < 2 ? u * W : side < 3 ? -16 : W + 16, side < 1 ? -16 : side < 2 ? H + 16 : u * H]
    else [p.x, p.y, p.wait] = [p.gx, p.gy, p.stray ? 0 : k.sit * R()]
    list.push(p)
    return p
  }
  const drop = (p: Prey, t: number) => {
    list.splice(list.indexOf(p), 1)
    if (!p.ghost) due.push({ kind: p.kind, at: t + (where.stage > 1 ? between(RETURN) : PREY[p.kind].back * (.7 + R() * .6)) })
  }
  const bring = (kind: Kind, edge: boolean) => {
    have.add(kind)
    if (PREY[kind].stay) due.push({ kind, at: now + PREY[kind].back * .4 })
    else for (let i = 0; i < (PREY[kind].stage < where.stage ? CARRY : PREY[kind].count); i++) add(kind, edge)
  }
  for (const kind of kinds) bring(kind, false)
  return {
    list,
    get mist() {
      return mist
    },
    get now() {
      return now
    },
    fog: (x: number, y: number) => void (mist = { x, y, from: now, until: now + MIST.last }),
    join: (kind: Kind) => bring(kind, true),
    call(kind: Kind, rare: Rare) {
      const y = H * (.3 + R() * .3)
      return Object.assign(add(kind, true, true), { rare, gold: false, hp: PREY[kind].hp * rare.hp, x: W + 10, y, ang: Math.PI, gx: W - RARE.edge * 2, gy: y, stray: false })
    },
    kill(p: Prey, t: number) {
      drop(p, t)
      if (save.rare && wish < 0 && open().length) wish = tally()
    },
    at(x: number, y: number, keep: Prey | null) {
      let best: Prey | null = null, near = 0
      for (const p of list) {
        const k = PREY[p.kind], d = Math.hypot(p.x - x, p.y - p.h * .7 - y)
        if (d < Math.max(k.len, k.wing * 2 + k.wide) / 2 * size(p) + 4 && (!best || best !== keep && (d < near || p === keep))) [best, near] = [p, d]
      }
      return best
    },
    step(dt: number, t: number, crew: { fly: { x: number; y: number }; held: Prey | null; mark?: Prey | null }[]) {
      now = t
      if (own('spray') && list.length && t >= (next < 0 ? next = t + MIST.first : next)) {
        const e = MIST.edge + MIST.reach
        next = t + MIST.every
        mist = { x: e + R() * (W - 2 * e), y: e + R() * (H - 2 * e), from: t, until: t + MIST.last }
      }
      if (mist && t < mist.until) for (const p of list) p.mist ||= Math.hypot(p.x - mist.x, (p.y - p.h * .7 - mist.y) / .6) <= MIST.reach
      if (own('ghost') && have.size && t >= (haunted < 0 ? haunted = t + GHOST.every : haunted)) {
        haunted = t + GHOST.every
        const { kind, ghost } = haunt(have)
        Object.assign(add(kind, false, true), { ghost, stray: false, rare: undefined, hp: PREY[kind].hp })
      }
      for (let i = due.length; i--;) {
        if (t < due[i].at) continue
        add(due.splice(i, 1)[0].kind, true)
      }
      for (let i = list.length; i--;) {
        const p = list[i], { x, y } = p
        let held = false
        for (const m of crew) held ||= m.held === p
        p.age += dt
        p.flash -= dt
        if (p.knock) p.knock -= dt
        if (p.ghost && !held && (p.ghost.left -= dt) <= 0) {
          drop(p, t)
          continue
        }
        if (held) [p.mend, p.calm] = [0, 0]
        if (held || !dt) continue
        if (p.pin === 1 && !crew.some(m => m.mark === p)) p.pin = .99
        heal(p, dt)
        let near = FAR, d = Math.hypot(FAR.x - x, FAR.y - y)
        for (const { fly } of crew) {
          const e = Math.hypot(fly.x - x, fly.y - y)
          if (e < d) near = fly, d = e
        }
        if (move(p, dt, t, near.x, near.y)) drop(p, t)
        else p.vx = (p.x - x) / dt, p.vy = (p.y - y) / dt
      }
    },
  }
}
