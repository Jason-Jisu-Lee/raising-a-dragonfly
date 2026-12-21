import { cast, PREY, type Kind } from '../../data/enemies/enemies'
import { BARRED, NEEDS } from '../../data/lair/open'
import { QUESTS } from '../../data/game/quests'
import { QUOTA, WILD, type Wild } from '../../data/game/wild'
import { afford, grow, level, save, spend, store } from './save'

const top = (stage: number) => cast(stage).reduce((a, b) => PREY[b].unlock > PREY[a].unlock ? b : a), MAYFLY = WILD.findIndex(w => w.kind === 'mayfly'), STUDY = QUESTS.findIndex(q => q.kind === 'auto')
const shut = (w: Wild) => !w.kind && save.quest <= QUESTS.findIndex(q => q.kind === top(w.stage - 1))

export const gate = (stage: number) => WILD.findIndex(w => !w.kind && w.stage === stage) + 1
export const reach = () => WILD.slice(0, save.got).reduce((n, w) => Math.max(n, w.stage), 1)
export const owns = (kind: string) => WILD.findIndex(w => w.kind === kind) < save.got
export const roster = (stage: number): Kind[] => [...stage > 1 ? [top(stage - 1)] : [], ...cast(stage).filter(k => stage > reach() || !PREY[k].unlock || owns(k))]
export const free = (w?: Wild) => !!w && WILD.indexOf(w) < save.most
export const fee = (w?: Wild) => free(w) ? 0 : w?.cost
export const barred = (w?: Wild) => !!w?.kind && !!BARRED[w.kind] && !level(BARRED[w.kind])
export const early = (w?: Wild) => !!w && !free(w) && (WILD.indexOf(w) > MAYFLY && save.quest <= STUDY || shut(w))
export function owed(w?: Wild) {
  const prev = w && WILD[WILD.indexOf(w) - 1]
  return w?.kind && w.stage > 1 && prev?.kind && !free(w) && (save.caught[prev.kind] ?? 0) < QUOTA ? prev.kind : undefined
}
export const need = (w?: Wild) => w && NEEDS[w.kind ?? w.name]
export const lacks = (w?: Wild) => early(w) || !!owed(w) || !!need(w) && level(need(w)![0]) < need(w)![1]

export function unlock() {
  const w = WILD[save.got], cost = fee(w)
  if (!w || !afford(cost) || barred(w) || lacks(w)) return
  save.most = Math.max(save.most, ++save.got)
  if (cost) spend(cost)
  save.far = Math.max(save.far, w.stage)
  grow()
  store()
  return w
}
