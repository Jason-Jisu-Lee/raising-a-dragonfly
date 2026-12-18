import { shake } from '../../core/math/shake'
import type { Ctx } from '../../core/screen/canvas'
import { own, save } from '../../core/save/save'
import { AMBUSH, FIGHT, DART, KNOCK } from '../../data/dragonfly/fight'
import { STAMINA } from '../../data/dragonfly/flight'
import { MIST } from '../../data/game/mist'
import { FOREST as C, UI } from '../../data/look/palette'
import { tag } from '../../ui/enemy/tag'
import { hint } from '../../ui/hint/hint'
import { tired } from '../../ui/hint/tired'
import { bar, LIFE } from '../../ui/parts/bar'
import { key } from '../../ui/parts/key'
import { rear } from '../../ui/parts/rear'
import { lock, marks } from '../../ui/parts/marks'
import { squeeze } from '../../ui/parts/squeeze'
import { drawPrey, under } from '../creatures/draw'
import { nudge } from '../creatures/knock'
import { top } from '../creatures/ghost'
import { specks } from '../creatures/mist'
import type { Prey } from '../creatures/prey'
import { span } from '../creatures/span'
import { jaws } from '../dragonfly/jaws'
import { wear } from '../dragonfly/sprite/sheet'
import { cut } from '../hunt/cut'
import type { hunt } from '../hunt/hunt'
import type { Member } from '../hunt/sim'
import { glints } from '../place/glints'
import { UNDER } from '../place/grove'
import { H, W } from '../../data/look/screen'
import { ctx, mk } from '../../core/screen/canvas'
import { place } from '../place/place'
import { stems } from '../place/stems'

const veil = ctx(mk(W, H))

function pose(m: Member, t: number) {
  const { fly } = m, chew = m.held ? 1 + +(m.bite > FIGHT.bite * .55) : 0, [spr, sh] = wear(save.color)(fly.heading, fly.frame, chew, fly.lean), [dx, dy] = KNOCK.look ? nudge(m.hurt, fly.ang, t) : [m.hurt > 0 ? m.hurt * 40 & 1 || -1 : 0, 0]
  return { m, spr, sh, half: spr.width >> 1, x: Math.round(fly.x) + dx, y: Math.round(fly.y - fly.h * .7) + dy }
}

export function render(g: Ctx, sim: ReturnType<typeof hunt>, clock: number, live: boolean, hot: Prey | null, me: Member | null, teach: boolean, weary: number, alone: boolean) {
  const { prey, fx, held } = sim, ready = own('dart') && !held && !sim.rest && !sim.used && sim.ready, jig = shake(sim.miss, DART.shake)
  const crew = (alone ? [sim] : sim.crew).map(m => pose(m, clock)).sort((a, b) => +(a.m === sim) - +(b.m === sim)), { x, y } = crew.at(-1)!, marked = sim.hand || !sim.herd.mark && !sim.held && !sim.rest ? sim.mark : null
  g.drawImage(place().art, 0, 0)
  glints(g, clock)
  fx.litter(g)
  const seen = alone ? [] : prey.list
  for (const p of seen) drawPrey(g, p, clock, true)
  const fog = prey.mist, reeds = stems(place())
  for (const c of crew) g.drawImage(c.sh, Math.round(c.m.fly.x + c.m.fly.h * .45) - c.half, Math.round(c.m.fly.y) - c.half)
  reeds.under(g)
  if (fog && !alone) specks(g, fog.x, fog.y, clock, Math.min(1, (clock - fog.from) / MIST.show, (fog.until - clock) / MIST.hide))
  for (const p of seen) drawPrey(g, p, clock)
  const drawn = new Set<Prey>()
  for (const c of crew) {
    const h = c.m.held
    const low = !!h && !drawn.has(h) && under(h)
    if (low) drawPrey(g, h!, clock)
    g.drawImage(c.spr, c.x - c.half, c.y - c.half)
    reeds.over(g, c.x, c.y, c.m.fly.y)
    if (!h || drawn.has(h)) continue
    drawn.add(h)
    if (!low) drawPrey(g, h, clock)
    if (h !== hot) bar(g, Math.round(h.x), Math.round(h.y - h.h * .7) + (Math.sin(c.m.fly.ang) > .35 ? 7 : -9), Math.max(0, h.hp) / top(h), LIFE, UI.foe)
  }
  for (const c of crew) jaws(g, c.x, c.y, c.m.fly.heading, c.m.jaw)
  const { roof, hid } = place()
  if (roof && hid) {
    const near = (x: number, y: number) => [[0, 0], [-14, 0], [14, 0], [0, -14], [0, 14]].some(([dx, dy]) => hid(x + dx, y + dy)), low = seen.filter(p => near(p.x, p.y - p.h * .35)), up = crew.filter(c => near(c.m.fly.x, c.m.fly.y - c.m.fly.h * .35))
    g.drawImage(roof, 0, 0)
    if (low.length || up.length) {
      veil.clearRect(0, 0, W, H)
      for (const p of low) drawPrey(veil, p, clock, true)
      for (const c of up) veil.drawImage(c.sh, Math.round(c.m.fly.x + c.m.fly.h * .45) - c.half, Math.round(c.m.fly.y) - c.half)
      for (const p of low) drawPrey(veil, p, clock)
      for (const c of up) veil.drawImage(c.spr, c.x - c.half, c.y - c.half)
      veil.globalCompositeOperation = 'destination-in'
      veil.drawImage(roof, 0, 0)
      veil.globalCompositeOperation = 'source-over'
      g.globalAlpha = UNDER
      g.drawImage(veil.canvas, 0, 0)
      g.globalAlpha = 1
    }
  }
  for (const p of seen) if (p.bleed > 0 && p !== hot && !drawn.has(p)) bar(g, Math.round(p.x), Math.round(p.y - p.h * .7) - 9, Math.max(0, p.hp) / top(p), LIFE, UI.foe)
  for (const p of seen) if (p.mist) specks(g, Math.round(p.x), Math.round(p.y - p.h * .7), clock + p.seed * 9, 1, span(p))
  const red = sim.herd.mark ?? (sim.hand ? marked : null), aim = ready || sim.primed, [grow, flash] = lock(red, clock, red === marked && aim)
  if (live) for (const p of new Set([sim.herd.mark, marked, hot])) if (p) marks(g, Math.round(p.x) + (p === marked ? jig : 0), Math.round(p.y - p.h * .7), (p === marked && aim ? squeeze(span(p), sim.primed ? sim.tight : sim.span()) : span(p)) + (p === red ? grow : 0), p === red ? flash : p === marked && !sim.hand ? UI.aim : UI.dim)
  const m = sim.mark
  if (live && own('ambush') && m && !held && m.free <= 0 && sim.span() <= AMBUSH.near && sim.behind(m)) rear(g, Math.round(m.x), Math.round(m.y - m.h * .7), sim.toward(m), UI.foe)
  const who = crew.find(c => c.m === me)
  if (live && who) marks(g, who.x, who.y, 13, UI.accent)
  if (live && own('dart') && !own('autodart') && sim.mark && !held && !sim.rest && !sim.used && !sim.primed && sim.span() <= DART.far * cut()) key(g, x - 5, y - 42, 'S', !!ready)
  if (live && teach) hint(g, sim, hot, clock)
  if (live && weary >= 0) tired(g, sim, weary)
  if (live) fx.numbers(g)
  if (live && hot) tag(g, hot, span(hot), sim.crew.some(c => c.held === hot && c.fly.y < hot.y), teach && !sim.mark && hot.kind === 'fruitfly' && clock % .7 < .16, sim.crew.some(c => c.held === hot))
  if (!live) return
  for (const c of crew) {
    if (c.m.health < c.m.cap) bar(g, c.x, c.y - 26, Math.max(0, c.m.health / c.m.cap), LIFE, UI.life)
    bar(g, c.x, c.y - 23, c.m.stamina / 100, 18, c.m.stamina < STAMINA.tired ? C.pink : UI.vigor)
  }
}
