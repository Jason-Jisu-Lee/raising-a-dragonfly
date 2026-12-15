import { morph, own, save } from '../../core/save/save'
import { view } from '../../core/screen/display'
import type { Tool } from '../../ui/dev/console'
import { DEMO } from '../../data/game/demo'
import { PLACES } from '../../data/game/map'
import { where } from '../place/place'
import { evo, lair } from './notices'
import { restart, run } from './run'
import { saved, stash } from './slots'

export const tools: (Tool | null)[] = import.meta.env.DEV ? [
  [() => 'x' + run.rate, () => {
    run.rate = run.rate % 8 * 2 || 1
  }],
  [() => '+500', () => {
    save.blood += 500
  }],
  [() => '+50k', () => {
    save.blood += 50000
  }],
  [() => '+5k EP', () => {
    save.points += 5000
  }],
  [() => 'Refill', () => Object.assign(run.sim, { stamina: 100, health: own('health') })],
  [() => 'Shop', () => lair.open(0)],
  [() => 'Evo', () => evo.open(() => {})],
  [() => 'Die', () => run.sim.die()],
  [() => PLACES[where.stage - 1], () => {
    where.stage = where.stage % PLACES.length + 1
    restart(false, true)
  }],
  [view.name, view.next],
  [() => performance.now() < saved.until ? saved.word : 'Save', stash.open],
  [() => DEMO.blur ? 'Blur on' : 'Blur off', () => {
    DEMO.blur = !DEMO.blur
  }],
] : []

if (import.meta.env.DEV) {
  const real = performance.now.bind(performance)
  let last = real(), at = last
  performance.now = () => {
    const t = real()
    at += (t - last) * run.rate
    last = t
    return at
  }
  Object.assign(globalThis, { peek: () => run.sim, run, save, morph })}
