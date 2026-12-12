import { mood } from '../../audio/player/music'
import { sound } from '../../audio/player/sound'
import { afford, fall, progress, save, wipe } from '../../core/save/save'
import { barred, fee, lacks, unlock } from '../../core/save/wild'
import { PREY } from '../../data/enemies/enemies'
import { WILD } from '../../data/game/wild'
import { front } from '../../ui/front/front'
import { intro } from '../../ui/front/intro'
import { slotPick } from '../../ui/front/slots'
import { hud } from '../../ui/hud/hud'
import { infoBox } from '../../ui/info/box'
import { rite } from '../../ui/lair/molting/moment'
import { settings } from '../../ui/settings/settings'
import { where } from '../place/place'
import { tools } from './dev'
import { rise } from './evolve'
import { ask, card, herald, lair, molt, rare, self } from './notices'
import { restart, run } from './run'
import { load } from './slots'
import { G } from './state'

const enter = () => {
  G.fade = 0
  save.started = true
}
const begin = () => {
  enter()
  mood(true)
}
export const story = intro(() => {
  enter()
  G.start = 0
}, () => mood(true))
export const saves = slotPick(i => {
  if (i !== save.slot) load(i)
  if (save.started) herald(begin, true)
  else story.begin()
})
export const title = front(() => saves.open(), () => opts.open(false), () => saves.shown())
const leave = () => {
  fall(false)
  restart()
  G.fade = 1
  run.paused = false
  mood(false)
}
export const opts = settings(leave, () => {
  wipe()
  restart()
  G.fade = 1
  run.paused = false
})
export const info = infoBox((x, y) => ui.icon(x, y) === 1)
export const layers = [rite, ask, rare, saves, lair, molt, card, self, info, opts], top = () => layers.find(l => l.shown())
export const halt = () => layers.some(l => l !== card && l !== self && l !== info && l.shown() && !(l === lair && lair.viewing()))
const flee = () => run.sim.away || (sound('flight'), progress('lair'), run.sim.flock())
const FIRST = 'This will reset the run. Continue?'
export const depart = () => save.fed ? flee() : ask.open([FIRST], [["Let's go!", flee], ["I'll stay a bit longer", () => {}]])
export const ui = hud(() => {
  run.paused = !run.paused
}, () => opts.open(true), () => void (run.sim.away || (G.cast = 0)), () => void (G.cast = -1), () => {
  const w = WILD[save.got]
  if (barred(w) || lacks(w) && afford(fee(w))) return void (sound('tired'), ui.balk())
  grow()
}, tools, name => void (name === 'Dragonfly' && run.sim.herd.eggs.push(0)), () => (run.sim.truce(), molt.open()), info.open, info.shown, evolve)

function evolve() {
  if (run.sim.away) return
  for (const l of [card, self, info]) l.close()
  run.paused = false
  G.cast = -1
  run.sim.herd.safe = true
  rise.begin()
}

function grow() {
  const w = run.sim.away ? undefined : unlock()
  if (w) sound('buy')
  if (w?.kind) progress('buy ' + w.kind)
  if (w?.kind && PREY[w.kind].stage === where.stage) run.sim.prey.join(w.kind)
  else if (w && !w.kind) progress('marsh'), run.sim.herd.onward = true, flee()
}
