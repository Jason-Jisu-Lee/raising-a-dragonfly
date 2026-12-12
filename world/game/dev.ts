import { own, save } from '../../core/save/save'
import { view } from '../../core/screen/display'
import type { Tool } from '../../ui/dev/console'
import { PLACES } from '../../data/game/map'
import { where } from '../place/place'
import { lair } from './notices'
import { restart, run } from './run'
import { snap } from './slots'

const said = { word: '', until: 0 }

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
  [() => 'Evo', () => lair.open(1)],
  [() => 'Die', () => run.sim.die()],
  [() => PLACES[where.stage - 1], () => {
    where.stage = where.stage % PLACES.length + 1
    restart(false, true)
  }],
  [view.name, view.next],
  [() => performance.now() < said.until ? said.word : 'Save', () => Object.assign(said, { word: 'Slot ' + snap(), until: performance.now() + 900 })],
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
  Object.assign(globalThis, { peek: () => run.sim })}
