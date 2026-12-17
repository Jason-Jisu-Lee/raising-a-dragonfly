import { reshuffle } from '../../audio/player/music'
import { shed } from '../../core/save/shed'
import { claim, own, save, store } from '../../core/save/save'
import { hunt } from '../hunt/hunt'
import { rotate, settle } from '../place/place'
import { G } from './state'

export const fresh = () => !save.caught.fruitfly && !save.tips.includes('train')
export const run = { sim: hunt(), rate: 1, paused: false }

export function restart(edge = false, keep = false, crew = own('mates') + 1, got = 0) {
  if (!keep) Object.assign(save, { got, haul: 0, lap: 0, deep: 0, tally: {}, runs: save.runs + +edge }), settle(), shed()
  if (edge && !keep) reshuffle()
  rotate(fresh())
  run.sim = hunt()
  for (let i = 1; i < crew; i++) Object.assign(hunt(run.sim).fly, { x: run.sim.fly.x + 18 * i, y: run.sim.fly.y + 22 * (i % 2 ? 1 : -1) })
  claim()
  Object.assign(G, { cast: -1, flee: -1, weary: -1, train: -1, taught: 9, pep: -1, hale: run.sim.health, bird: -99 })
  if (edge) run.sim.crew.forEach((m, i) => Object.assign(m.fly, { x: 10, ang: 0, y: run.sim.fly.y + 22 * i * (i % 2 ? 1 : -1) }))
  store()
}

export function onward() {
  const alive = run.sim.crew.map(({ health, stamina }) => ({ health, stamina })), { kills, eggs, mists } = run.sim.herd
  settle()
  save.deep = 0
  restart(true, true, alive.length)
  run.sim.crew.forEach((m, i) => Object.assign(m, alive[i]))
  Object.assign(run.sim.herd, { kills, eggs, mists })
}
