import { save } from '../../core/save/save'
import { GLOW } from '../../data/game/hints'
import { QUESTS } from '../../data/game/quests'
import { GOALS } from '../../data/lair/open'
import { now } from './plan'

let who = '', at = 0

export function glow(name: string) {
  const kind = QUESTS[save.quest]?.kind ?? '', tag = 'glow:' + kind
  if (GOALS[name] !== kind || save.tips.includes(tag)) return -1
  if (who !== tag) [who, at] = [tag, now()]
  const u = now() - at
  if (u >= GLOW.n * GLOW.each) save.tips.push(tag)
  return u
}
