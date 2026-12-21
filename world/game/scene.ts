import { hush } from '../../audio/player/music'
import { sound } from '../../audio/player/sound'
import { shade, veil } from '../../core/draw/dissolve'
import type { Scene } from '../../core/loop/scene'
import { ctx, mk, type Ctx } from '../../core/screen/canvas'
import { UI } from '../../data/look/palette'
import { H, W } from '../../data/look/screen'
import { molt } from '../../core/save/molt'
import { shed } from '../../core/save/shed'
import { instore } from '../../core/save/armed'
import { level, own, progress, save, store } from '../../core/save/save'
import { gate, owns } from '../../core/save/wild'
import { LINGER, QUESTS } from '../../data/game/quests'
import { GOALS } from '../../data/lair/open'
import { CLAMP, DART, FIGHT, LIFE } from '../../data/dragonfly/fight'
import { LIFE as TOLD, NEWS, SPOT, TIPS, TIRED, TRAIN } from '../../data/game/hints'
import { UNKNOWN } from '../../data/game/unknown'
import { EVOLVE } from '../../data/game/evolve'
import { timer } from '../../ui/dev/timer'
import { DUSK, RECALL } from '../../data/game/map'
import { clamp } from '../../core/math/clamp'
import { idle, lesson } from '../../ui/hint/lesson'
import { age, quiet, teach, telling } from '../../ui/hint/life'
import { spot } from '../../ui/hint/spot'
import { tip } from '../../ui/hint/tip'
import { train } from '../../ui/hint/train'
import { unlocked } from '../../ui/hint/unlock'
import { opening, since } from '../../ui/quest/quest'
import { glow, tick } from '../../ui/track/track'
import { huge } from '../../ui/hint/huge'
import { BIRD } from '../../data/game/bird'
import { shadow, watch } from './bird'
import { rise } from './evolve'
import { summon } from './giant'
import { input } from './input'
import { depart, halt, info, layers, story, title, top, ui } from './menus'
import { ask, card, dread, fate, herald, indoors, lair, mourn, omen, self } from './notices'
import { render } from './render'
import { advance, alone, asleep, born, bound, reveal } from './opening'
import { fresh, onward, restart, run } from './run'
import { place, settle, where } from '../place/place'
import { unknown } from '../unknown/unknown'
import { G } from './state'

const darting = () => QUESTS[save.quest]?.kind === 'dart', thing = unknown(), was = ctx(mk(W, H))

function paint(g: Ctx, full: boolean) {
  const home = indoors()
  if (home && !lair.viewing()) for (const art of [place().art, place().roof]) art && g.drawImage(art, 0, 0)
  else render(g, run.sim, G.clock, full && G.fade <= 0 && !asleep(), top() || G.train >= 0 ? null : G.hot, top() ? null : G.me, !save.caught.fruitfly && !bound() && G.train < 0, G.weary, alone() || G.fade > 0), thing.draw(g)
  if (G.fade > 0) title.draw(g, G.fade)
  else if (!home && full) {
    if (G.bird > 0) shadow(g, G.bird), huge(g, G.bird - BIRD.shadow)
    ui.draw(g, run.paused, run.sim, darting() && !save.fed ? -1 : Math.min(born(), G.back))
    if (G.news >= NEWS.wait && since() >= 0) unlocked(g, G.news - NEWS.wait)
    if (G.tip >= 0) tip(g, G.say, G.tip, G.span)
    if (G.spot) spot(g, G.spot, ui.spot(), G.spun)
    lesson(g, run.sim, G.news >= 0 ? null : telling() ? TOLD.lines : G.pep >= 0 ? TRAIN.say : since() < 0 ? null : G.weary >= 0 ? TIRED.lines : null)
    if (G.train >= 0 || G.taught < TRAIN.out) train(g, run.sim, G.train >= 0 ? G.hot : null, G.train >= 0 ? clamp(G.train / TRAIN.in) : 1 - G.taught / TRAIN.out)
    if (G.dusk > 0) veil(g, Math.min(1, G.dusk))
  }
}

export const stage1: Scene = {
  enter: () => (settle(), restart(false, true)),
  update(real) {
    const dt = real * run.rate
    tick(real)
    if (halt()) card.close(), self.close(), info.close()
    story.update(dt)
    fate.update(dt)
    omen.update(dt)
    rise.update(dt)
    if (!run.sim.crew.includes(run.sim)) [run.sim, G.hale] = [run.sim.crew[0] as typeof run.sim, run.sim.crew[0].health]
    const { sim } = run, peek = lair.viewing(), still = sim.away || rise.on() || indoors() && !peek
    if (still !== G.calm) hush(G.calm = still, rise.on() ? (EVOLVE.gone + EVOLVE.fade) * 1000 : undefined)
    if (G.fade > 0) return sim.hover(dt, G.clock += dt, title.perch())
    if (advance(dt)) return
    if (fate.on() || omen.on() || rise.dark() || bound() && fresh()) return save.time += dt, thing.idle(dt), sim.idle(dt, G.clock += dt)
    if (run.paused) return
    if (halt() || (G.halt -= dt) > 0) return void (save.time += dt)
    if (G.train < 0 && !bound() && fresh()) G.train = 0, ui.hover(-9, -9)
    if (G.train >= 0) return void (G.train += real, save.time += dt)
    if (G.spot) {
      if (G.spun >= 0 && !sim.crew.some(m => m.jaw < CLAMP.shut)) return void (G.spun += real, save.time += dt)
      if (G.spun >= 0) G.spun = -SPOT.out
      if ((G.spun += real) >= 0) G.spot = null
    }
    const first = !Object.keys(save.caught).length, was = save.blood, h = sim.held
    for (let i = 0; i < run.rate; i++) sim.step(real, G.clock += real)
    thing.step(sim.crew, dt, save.deep, sim.herd.safe)
    ;[G.eye, G.here] = [thing.since(), thing.here()]
    if (!G.here && G.eye >= UNKNOWN.card && !save.tips.includes('being')) sound('cork'), dread.open()
    const want = QUESTS[save.quest]?.kind ?? ''
    if (!peek) {
      watch(sim, dt)
      summon(dt)
      if (G.news >= 0 && (G.news < NEWS.wait || since() >= 0) && (G.news += dt) > NEWS.wait + NEWS.hold) G.news = -1
      if (TIPS.list.some(h => h.at && save.quest >= h.at && !save.tips.includes(h.kind))) G.late += dt
      const due = G.tip < 0 && G.news < 0 && G.bird <= -9 && since() >= 0 && TIPS.list.find(h => (h.at ? save.quest >= h.at && G.late >= h.wait! : (save.caught[h.kind] ?? 0) >= (h.n ?? 1)) && !save.tips.includes(h.kind))
      if (due) save.tips.push(due.kind), [G.tip, G.say, G.span, G.late] = [0, due.say, due.hold ?? TIPS.hold, due.at ? 0 : G.late]
      const ripe = !G.spot && own('clamp') && !own('autoclamp') && !save.tips.includes('clamp') && sim.ripe().find(m => G.clock - m.took >= SPOT.wait)
      if (ripe) [G.spot, G.spun] = [ripe.held, 0]
      if (G.tip >= 0 && (G.tip += dt) > G.span) G.tip = -1
      if (since() > LINGER && (want.startsWith('buy ') ? owns(want.slice(4)) : want === 'marsh' ? where.stage > 1 : Object.entries(GOALS).some(([name, kind]) => kind === want && level(name)))) progress(want)
    }
    const hurt = sim.health < G.hale
    Object.assign(G, { hale: sim.health, cut: G.cut + dt, lit: G.lit + dt, fled: G.fled + dt, taught: G.taught + dt })
    if (G.flee >= 0 && (G.here || sim.away)) G.flee = -1
    else if (G.flee >= 0 && (G.flee += real) >= UNKNOWN.hold) [G.flee, G.fled] = [-1, 0], save.tips.includes('retreat') || save.tips.push('retreat'), depart()
    if (G.cast >= 0 && (hurt || sim.away)) [G.part, G.cast, G.cut] = [G.cast / RECALL.time, -1, sim.away ? 9 : 0]
    else if (G.cast >= 0 && (G.cast += dt) >= RECALL.time) [G.cast, G.lit] = [-1, 0], depart()
    if (opening() && !save.tips.includes('aviator')) save.tips.push('aviator'), G.pep = 0
    if (G.pep >= 0 && (G.pep += dt) > TRAIN.hold) G.pep = -1
    if (first && h && Object.keys(save.caught).length) teach(h.x, h.y - h.h * .7, save.blood - was)
    age(dt)
    if (sim.jolt) [sim.jolt, G.halt] = [false, DART.freeze]
    for (const m of sim.crew) m.jolt = false
    if (!save.tired && save.quest > 1 && idle() && quiet() && G.pep < 0 && G.news < 0 && since() >= 0) sim.stamina *= 1 - Math.min(1, dt / Math.max(dt, TIRED.after - (G.worn += dt)))
    sim.low = +(!save.tired && G.worn < TIRED.after)
    if (sim.spent) {
      sim.spent = false
      if (!save.tired) [save.tired, G.weary] = [true, 0]
    }
    if (sim.herd.crunch) sim.herd.crunch = false, sound('crunch')
    if (G.back < 0 && G.back + dt >= 0) sound('cork')
    G.back += dt
    if (G.weary >= 0 && (G.weary += dt, sim.rest ? (G.woke = TIRED.stay, false) : (G.woke -= dt) < 0)) G.weary = -1
    if (sim.herd.lost) sound('fall')
    if (sim.herd.lost && !sim.herd.fell && !save.mourned) save.mourned = true, ask.open(["You've lost a Dragonfly", '', instore() ? `Fallen Dragonflies respawn in ${LIFE.egg - own('egg')} seconds` : 'Fallen Dragonflies always return on the next run', `If all of your Dragonflies fall, you will lose ${FIGHT.loss}% of your lifeblood`], [['Got it', () => {}]])
    if (sim.herd.fell) mourn()
    sim.herd.fell = sim.herd.lost = false
    if (!sim.away || !sim.gone()) G.dusk = Math.max(0, G.dusk - dt / DUSK)
    else if ((G.dusk += dt / DUSK) >= 1) sim.herd.onward ? onward() : (shed(), lair.open(0, () => (save.fed = true, herald(() => {
      restart(true, false, undefined, gate(where.stage))
      if (!save.told) [save.told, G.news] = [true, 0]
      if (darting()) G.back = -DUSK
    }))))
    save.time += dt
    save.lap += dt
    if (molt(dt)) for (const { fly } of sim.crew) sim.fx.hit(fly.x, fly.y - fly.h * .7 - 16, 'Molt', UI.gold)
    if (where.stage > 1 && !rise.on()) save.deep += dt
    if ((G.kept += dt) < 5) return
    G.kept = 0
    store()
  },
  draw(g) {
    const see = rise.hud()
    paint(g, see >= 1)
    if (see > 0 && see < 1) paint(was, true), g.globalAlpha = see, g.drawImage(was.canvas, 0, 0), g.globalAlpha = 1
    rise.draw(g)
    story.draw(g)
    for (let i = layers.length; i--;) layers[i].draw(g)
    fate.draw(g)
    omen.draw(g)
    if (import.meta.env.DEV && G.fade <= 0) timer(g, thing.left())
  },
  over(g, k) {
    const dark = shade.n
    shade.n = 0
    if (G.fade > 0) title.over(g, k, G.fade, dark)
    glow(g, k, indoors() ? 0 : G.fade > 0 ? G.fade : rise.hud(), dark)
    reveal(g, k)
  },
  ...input,
}
