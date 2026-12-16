import { hush } from '../../audio/player/music'
import { instore } from '../../core/save/armed'
import { shed } from '../../core/save/shed'
import { own, progress, save, store } from '../../core/save/save'
import type { Ctx } from '../../core/screen/canvas'
import { FIGHT } from '../../data/dragonfly/fight'
import { START } from '../../data/game/start'
import { enemyCard } from '../../ui/enemy/card'
import { evolution } from '../../ui/evolution/shop'
import { flyCard } from '../../ui/fly/card'
import { dialog } from '../../ui/parts/dialog'
import { story } from '../../ui/parts/story'
import { lairScreen } from '../../ui/lair/lair'
import { rareIntro } from '../../ui/rare/intro'
import { beingCard } from '../../ui/unknown/card'
import type { Prey } from '../creatures/prey'
import { restart, run } from './run'
import { G } from './state'

const LINE = [''], READ = () => START.base + LINE[0].length * START.each
const caught = () => Object.values(save.caught).reduce((a, b) => a + b, 0)
const pool = (run: number) => [...START.lines, ...save.best > 0 ? [`Best run so far: ${Math.round(save.best).toLocaleString('en-US')} lifeblood`] : [], ...caught() ? [`${caught().toLocaleString('en-US')} prey caught, all time`] : [], ...run > 1 ? [`Run ${run}`] : []]
let after = () => {}

export const ask = dialog(), rare = rareIntro(), card = enemyCard(), self = flyCard(), lair = lairScreen(), evo = evolution(), dread = beingCard(() => (save.tips.push('being'), store()))
export const indoors = () => lair.shown() || evo.shown()

const calls = [0, .6].map(edge => story([LINE], () => after(), edge, edge, READ))
export const omen = { on: () => calls.some(c => c.on()), next: () => calls.forEach(c => c.next()), update: (dt: number) => calls.forEach(c => c.update(dt)), draw: (g: Ctx) => calls.forEach(c => c.draw(g)) }

export function herald(then: () => void, soft = false) {
  const all = pool(save.runs + (soft ? 1 : 2)), rest = all.filter(l => l !== LINE[0])
  LINE[0] = rest[Math.random() * rest.length | 0] ?? all[0]
  after = then
  calls[+soft].begin()
}

export const fate = story([['All of your Dragonflies have fallen', .8, `You have lost ${FIGHT.loss}% of your lifeblood`]], () => {
  run.sim.away = true
  G.dusk = 1
  shed()
  instore() ? restart(true) : lair.open(0, () => herald(() => restart(true)))
}, 0, 0, 5)

export function mourn() {
  hush(true)
  fate.begin()
}

export function attack(p: Prey | null) {
  if (!p || run.paused || run.sim.away) return
  const h = run.sim.herd
  if (own('auto')) return void (save.marked = true, h.mark = p)
  if (run.sim.crew.some(m => m.held === p)) return
  Object.assign(run.sim, { mark: p, hand: true })
  G.train = -1
  if (!save.caught.fruitfly && !save.tips.includes('train')) save.tips.push('train'), G.taught = 0
}

export function inspect(p: Prey | null) {
  if (!p) return false
  if (p.kind === 'fruitfly') progress('look')
  card.open(p)
  return true
}
