import { BLUE } from '../../data/dragonfly/colors'
import { STAT } from '../../data/dragonfly/stats'
import { card } from '../parts/card'
import type { Details } from '../parts/details'
import { rows, shown } from '../lair/stats'

const me = (): Details => ({
  name: 'Dragonfly', col: BLUE, about: 'Agile predatory insect',
  rows: rows().map(([n, s, , , hint], i) => [n, shown(i, STAT[s], STAT.speed), hint]),
  skills: [],
})

export function flyCard() {
  const c = card(me)
  return { ...c, open: () => c.open(true) }
}
