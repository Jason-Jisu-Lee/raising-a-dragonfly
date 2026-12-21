import { mood } from '../../audio/player/music'
import { sound } from '../../audio/player/sound'
import { afford, fall, progress, save, wipe } from '../../core/save/save'
import { barred, fee, lacks, unlock } from '../../core/save/wild'
import { PREY } from '../../data/enemies/enemies'
import { WILD } from '../../data/game/wild'
import { front } from '../../ui/front/front'
import { intro } from '../../ui/front/intro'
import { slotPick } from '../../ui/front/slots'
import { evolveBox } from '../../ui/evolve/box'
import { hud } from '../../ui/hud/hud'
import { infoBox } from '../../ui/info/box'
import { settings } from '../../ui/settings/settings'
import { where } from '../place/place'
import { tools } from './dev'
import { rise } from './evolve'
import { ask, card, dread, evo, herald, lair, rare, self } from './notices'
import { HOME } from '../../data/game/map'
import { restart, run } from './run'
import { load, stash } from './slots'
import { G } from './state'

const enter = () => void (G.fade = 0, save.started = true, Object.assign(run.sim.fly, HOME))
export const story = intro(() => (enter(), G.start = 0), () => mood(), () => mood(true))
const saves = slotPick(i => {
  if (i !== save.slot) load(i)
  if (save.started) herald(() => (enter(), mood(true)), true)
  else story.begin()
})
export const title = front(() => saves.open(), () => opts.open(false), () => saves.shown())
const quit = () => {
  restart()
  G.fade = 1
  run.paused = false
}
export const opts = settings(() => (fall(), quit(), mood(false)), () => (wipe(), quit()))
export const info = infoBox((x, y) => ui.icon(x, y) === 1)
export const sure = evolveBox(() => {
  run.paused = false
  G.cast = -1
  run.sim.herd.safe = true
  rise.begin()
})
export const layers = [ask, dread, sure, rare, saves, stash, lair, evo, card, self, info, opts], top = () => layers.find(l => l.shown())
export const halt = () => layers.some(l => l !== card && l !== self && l !== info && l.shown() && !(l === lair && lair.viewing()))
export const depart = () => run.sim.away || (sound('flight'), progress('lair'), run.sim.flock())
export const ui = hud(() => void (run.paused = !run.paused), () => opts.open(true), () => void (run.sim.away || (G.cast = 0)), () => void (G.cast = -1), all => {
  const w = WILD[save.got]
  if (barred(w) || lacks(w) || !afford(fee(w))) return void (sound('tired'), ui.balk())
  grow(all)
}, tools, name => void (name === 'Dragonfly' && run.sim.herd.eggs.push(0)), info.open, info.shown, evolve)

function evolve() {
  if (run.sim.away || G.eye >= 0) return false
  sure.open()
  return true
}

function grow(all = false) {
  let w = run.sim.away ? undefined : unlock()
  if (w) sound('buy')
  for (; w; w = all && WILD[save.got]?.kind ? unlock() : undefined) {
    if (w.kind) progress('buy ' + w.kind)
    if (w.kind && PREY[w.kind].stage === where.stage) run.sim.prey.join(w.kind)
    else if (!w.kind) progress('marsh'), run.sim.herd.onward = true, depart()
  }
}
