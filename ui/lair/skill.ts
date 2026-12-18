import { num } from '../../core/math/num'
import { clamp } from '../../core/math/clamp'
import { ctx, mk, type Ctx } from '../../core/screen/canvas'
import { dissolve } from '../../core/draw/dissolve'
import { white } from '../../core/draw/white'
import { own, save } from '../../core/save/save'
import { DF } from '../../data/dragonfly/body'
import { BLEED, CLAMP, DART, EXTRA, FIGHT } from '../../data/dragonfly/fight'
import { FLY, STAMINA } from '../../data/dragonfly/flight'
import { cast, PREY, type Kind } from '../../data/enemies/enemies'
import { SWING } from '../../data/enemies/moves'
import { FOREST, UI } from '../../data/look/palette'
import { H, W } from '../../data/look/screen'
import { drawPrey } from '../../world/creatures/draw'
import type { Prey } from '../../world/creatures/prey'
import { span } from '../../world/creatures/span'
import { jaws } from '../../world/dragonfly/jaws'
import { wear } from '../../world/dragonfly/sprite/sheet'
import type { Perch, Place } from '../../world/place/kit'
import { place, where } from '../../world/place/place'
import { bar, LIFE } from '../parts/bar'
import { key } from '../parts/key'
import { marks } from '../parts/marks'
import { rear } from '../parts/rear'
import { squeeze } from '../parts/squeeze'
import { pair } from '../text/pair'
import { text } from '../text/text'
import { bled } from './bled'
import { chain, CHAIN } from './chain'
import { frenzy, FRENZIED } from './frenzy'
import { spook } from './spook'

type Act = {
  hit: number; bonus: number; slide: number; rush?: boolean; cue?: number; jolt?: boolean; quiet?: boolean; plain?: boolean; spot?: number; run?: number; perch?: number; gone?: boolean; kind?: Kind; sting?: number; jaw?: number
  bites?: number[]; adds?: number[]; times?: number[]; pop?: [number, string]; bar?(t: number): number; life?(t: number): number; foe(t: number): number[]; mark?(g: Ctx, x: number, y: number, ang: number, since: number): void; scene?(g: Ctx, t: number): void
}

const BW = 176, BH = 112, MID = 60, X = 394, Y = 44, RUN = 2.2, FADE = .4, WAIT = 1, EDGE = .25, GLIDE = .6, SIT = 30, RISE = .35, LOW = Math.round(MID + FLY.height * .7), stage = ctx(mk(BW, BH))
const near = (t: number, at: number) => [100 + 10 * Math.min(1, t / at), 0]
const ACTS: Record<string, Act> = {
  'Dart': { hit: 1.5, bonus: 2, slide: 12, cue: .86, jolt: true, foe: () => [126, -1.2] },
  'Ambush': {
    hit: 1.4, bonus: 2, slide: 10, foe: t => [84 + 30 * Math.min(1, t / 1.4), 0],
    mark(g, x, y, ang, since) {
      if (since > -.6 && since < 0) rear(g, x, y, ang, UI.foe)
    },
  },
  'Perch Hunter': { hit: 2, bonus: 1.5, slide: 10, run: 2.9, perch: .9, foe: () => [124, -1.2], bar: t => t < .9 ? .8 + t * .22 : 1 - (t - .9) * .02 },
  'Wing Clip': { hit: 1, bonus: 1, slide: 10, run: 5.2, bites: [0, .8, 1.6, 2.4, 3.2], adds: [0, 1, 1, 2, 2], foe: t => near(t, 1) },
  'Chain Dart': { hit: 9, bonus: 2, slide: 0, run: CHAIN, foe: () => [0, 0], scene: chain },
  'Dive Strike': { hit: .8, bonus: 2, slide: 26, rush: true, foe: () => [112, Math.PI] },
  'Refuel': { hit: 1.4, bonus: 1, slide: 10, gone: true, foe: t => near(t, 1.4), pop: [1.4, '+1'], bar: t => t < 1.4 ? .3 - t * .02 : .27 + .04 * Math.min(1, (t - 1.4) / .3) },
  'Auto Target': { hit: 1.6, bonus: 1, slide: 10, spot: .25, foe: () => [120, -1.2] },
  'Clamp': {
    hit: 1.4, bonus: 1, slide: 10, run: 3.6, bites: [0, .25, 1.25], times: [1, 2, 1], plain: true, jaw: .25 - CLAMP.shut, foe: t => near(t, 1.4),
    mark(g, x, y, _, since) {
      if (since >= 0 && since < .7) key(g, Math.round(x) - 24, Math.round(y) - 30, '1', since >= .25 - CLAMP.shut && since < .4 - CLAMP.shut)
    },
  },
  'Auto Dart': { hit: 1.5, bonus: 2, slide: 12, cue: .86, jolt: true, quiet: true, foe: () => [126, -1.2] },
  'Second Wind': { hit: 5, bonus: 1, slide: 0, foe: () => [400, 0], pop: [.8, '+20%'], bar: t => t < .8 ? .16 - t * .0875 : t < 1.8 ? .09 + .2 * (t - .8) : .29 - (t - 1.8) * .02 },
  'Double Bite': { hit: 1.4, bonus: 1, slide: 10, bites: [0, .15], foe: t => near(t, 1.4) },
  'Death Grip': { hit: 1, bonus: 1, slide: 10, run: 3.6, bites: [0, 1, 2], foe: t => near(t, 1), bar: t => Math.max(0, .06 - t * .04) },
  'Bleed': { hit: 9, bonus: 1, slide: 0, run: .9 + BLEED.time + .3, foe: () => [0, 0], scene: bled },
  'Sixth Sense': { hit: 1, bonus: 1, slide: 10, run: 5.5, bites: [0, .7, 1.4, 2.1, 2.8, 3.5], times: [1, 1, 1, 1, 1, EXTRA.sixth], foe: t => near(t, 1) },
  'Ghost Prey': { hit: 9, bonus: 1, slide: 0, run: 4, foe: () => [0, 0], scene: spook },
  'Counter': { hit: 1.2, bonus: 1, slide: 10, run: 3.5, kind: 'bumblebee', sting: 1.75, bites: [0, 1.45], times: [1, 2], foe: () => [118, Math.PI] },
  'Frenzy': { hit: 9, bonus: 1, slide: 0, run: FRENZIED, foe: () => [0, 0], scene: frenzy },
  'Blood Rush': { hit: 1.4, bonus: 1, slide: 10, gone: true, foe: t => near(t, 1.4), pop: [1.4, '+1'], life: t => t < 1.4 ? 1 / 3 : 2 / 3 },
}
export const moves = (name = '') => !!ACTS[name]
ACTS['Quick Target'] = ACTS['Auto Target']
const PROPS = ['pads', 'reeds', 'flowers', 'stones'], WAY = [45, 70, 94], spots = new WeakMap<Place, Perch | undefined>()
let playing = '', from = 0

function roost() {
  const here = place(), { perches, zones, wet } = here
  if (spots.has(here)) return spots.get(here)
  const busy = (p: Perch) => WAY.reduce((n, d) => n + zones.filter(z => PROPS.includes(z.kind) && ((p.x + d - z.x) / z.rx) ** 2 + ((p.y - 10 - z.y) / z.ry) ** 2 < 1).length, +!wet(p.x + WAY[2], p.y - 10, 8))
  const best = perches.filter(p => p.x >= SIT && p.x <= W - BW + SIT && p.y >= LOW && p.y <= H - BH + LOW).reduce<Perch | undefined>((a, b) => !a || b.h < a.h || b.h === a.h && busy(b) < busy(a) ? b : a, undefined)
  spots.set(here, best)
  return best
}

function frame(act: Act, t: number) {
  const kind = act.kind ?? cast(where.stage).find(k => PREY[k].zone !== 'swarm')!, k = PREY[kind], bit = t >= act.hit, n = DF.flapFrames, mouth = DF.mouth * DF.scale + k.len / 2, u = Math.min(1, t / act.hit), cue = act.cue ?? 2
  const pre = cue / (cue + DART.speed * (1 - cue)), pace = u < cue ? u * pre / cue : pre + (u - cue) / (1 - cue) * (1 - pre), glide = act.slide * (1 - (1 - Math.min(1, Math.max(0, t - act.hit) / GLIDE)) ** 2)
  const lift = act.perch, sit = lift === undefined ? undefined : roost(), still = lift !== undefined && t < lift, go = clamp((t - (lift ?? 0)) / (act.hit - (lift ?? 0)))
  const tall = lift === undefined ? FLY.height : (sit?.h ?? 1) + (FLY.height - (sit?.h ?? 1)) * (1 - (1 - clamp((t - lift) / RISE)) ** 2), fy = Math.round(MID + (FLY.height - tall) * .7)
  const fx = lift !== undefined ? SIT + (act.foe(act.hit)[0] - mouth - SIT) * go ** 1.6 + glide : -14 + (act.foe(act.hit)[0] - mouth + 14) * (act.cue ? pace : u) + glide
  const [ex, ang] = bit ? [fx + mouth, act.foe(act.hit)[1]] : act.foe(t), ey = bit ? MID : MID + Math.sin(t * 3) * 2, swing = t - (act.sting ?? 99)
  const foe = { kind, x: ex, y: ey + (bit ? FLY.height : k.h) * .7, h: bit ? FLY.height : k.h, ang, hp: k.hp, wings: true, flash: bit && t < act.hit + .1 ? 1 : 0, seed: .3, swing: swing >= 0 ? swing / SWING.time : 1 } as Prey
  const dead = !!act.gone && t >= act.hit + .12, hurt = swing - SWING.hit * SWING.time, lost = Math.max(0, k.power - own('armor')), hit = hurt >= 0 && hurt < FIGHT.flash && lost > 0
  const [fly, shade] = wear(save.color)(DF.headings / 4, still ? n : Math.floor(t * FLY.beat * n * (bit ? 1.3 : 1)) % n, bit && !dead ? 1 + +(t * 3 % 1 > .5) : 0), half = fly.width >> 1, far = ex - fx - mouth
  stage.drawImage(place().art, sit ? Math.round(sit.x) - SIT : W / 2 - BW / 2, sit ? Math.round(sit.y) - LOW : H / 2 - BH / 2, BW, BH, 0, 0, BW, BH)
  if (act.scene) return act.scene(stage, t), stage.canvas
  if (!dead) drawPrey(stage, foe, t, true)
  stage.drawImage(shade, Math.round(fx + tall * .45) - half, LOW - half)
  if ((act.rush || u >= cue) && !bit) for (const [dx, dy, len] of [[-22, -5, 9], [-28, 1, 13], [-21, 6, 8]]) {
    stage.fillStyle = place().look.water[4]
    stage.fillRect(Math.round(fx + dx - len), MID + dy, len, 1)
  }
  if (!dead) drawPrey(stage, foe, t)
  if (act.cue && !bit) marks(stage, Math.round(ex), Math.round(ey), squeeze(span(foe), far), act.quiet ? UI.aim : UI.foe)
  if (act.spot !== undefined && !bit && t >= act.spot) marks(stage, Math.round(ex), Math.round(ey), span(foe), UI.aim)
  if (act.cue && !act.quiet && !bit && far <= DART.far) key(stage, Math.round(fx) - 5, MID - 30, 'S', u >= cue)
  act.mark?.(stage, ex, ey, ang, t - act.hit)
  stage.drawImage(hit ? white(fly, FOREST.white) : fly, Math.round(fx) - half, fy - half)
  if (act.jaw !== undefined) jaws(stage, Math.round(fx), fy, DF.headings / 4, t - act.hit - act.jaw)
  if (act.bar) {
    const v = Math.max(0, act.bar(t))
    bar(stage, Math.round(fx), fy - 23, v, 18, v * 100 < STAMINA.tired ? FOREST.pink : UI.vigor)
  }
  if (act.life) bar(stage, Math.round(fx), fy - 26, act.life(t), LIFE, UI.life)
  if (hurt >= 0 && hurt < .7) text(stage, lost ? '-' + num(lost) : '0', Math.round(fx), Math.round(fy - 16 - hurt * 22), lost ? FOREST.pink : UI.text, 'c', UI.panel)
  if (act.pop && t >= act.pop[0] && t < act.pop[0] + .9) text(stage, act.pop[1], Math.round(fx), Math.round(MID - 26 - (t - act.pop[0]) * 14), act.life ? UI.life : UI.vigor, 'c', UI.panel)
  ;(act.bites ?? [0]).forEach((b, i) => {
    const s = t - act.hit - b, was = act.adds?.[i - 1] ?? 0, add = act.adds?.[i] ?? 0, base = own('power'), many = act.times?.[i] ?? 1, total = base * act.bonus * many + add, x = Math.round(ex) +(act.bar || act.life ? 14 : 0), y = Math.round(ey - 12 - s * 22)
    if (s < 0 || s >= .7) return
    if (!act.plain && (act.bonus > 1 || add > was || many > 1)) pair(stage, num(total), num(base) + '+' + num(total - base), x, y)
    else text(stage, num(total), x, y, UI.text, 'c', UI.panel)
  })
  return stage.canvas
}

export function skill(g: Ctx, name = '') {
  const now = performance.now() / 1000
  if (name !== playing) [playing, from] = [name, now]
  const act = ACTS[playing], run = act?.run ?? RUN, t = (now - from) % (run + FADE + WAIT), stop = act?.jolt ? DART.freeze : 0
  if (!act || t > run + FADE) return
  dissolve(g, frame(act, t < act.hit ? t : Math.max(act.hit, t - stop)), X, Y, Math.min(1, t / EDGE, (run + FADE - t) / FADE))
}
