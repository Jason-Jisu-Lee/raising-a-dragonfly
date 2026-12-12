import { QUESTS } from '../../data/game/quests'
import { save } from './save'

const done = (i: number) => i >= 0 && save.quest > i
export const armed = () => done(QUESTS.findIndex(q => q.arms))
export const past = (kind: string) => done(QUESTS.findIndex(q => q.kind === kind))
export const instore = () => past('ladybug')
