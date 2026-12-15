import { clamp } from '../../core/math/clamp'
import { num, short } from '../../core/math/num'
import { due, each, full, left } from '../../core/save/molt'
import { morph, save } from '../../core/save/save'
import type { Ctx } from '../../core/screen/canvas'
import { LOOK } from '../../data/game/demo'
import { note } from '../parts/note'
import { veil } from '../parts/veil'
import { chip } from './chip'
import { line } from './line'
import { B, BOX } from './plan'
import { ring } from './ring'
import { sliver } from './sliver'
import { ticks } from './ticks'

const LOOKS = [line, ring, ticks, chip, sliver], POP = .5, pct = (v: number) => `+${num(+(v * 100).toFixed(1))}%`
let seen = -1, at = -9, hot = false

export const molts = {
  hover: (x: number, y: number) => void (hot = x >= BOX[0] - 2 && x < BOX[0] + BOX[2] + 2 && y >= BOX[1] - 2 && y < BOX[1] + BOX[3] + 2),
  draw(g: Ctx) {
    const look = LOOKS[LOOK.molt - 1], t = left(), now = performance.now() / 1000
    if (!look || t < 0) return void (seen = -1, BOX[2] = 0)
    if (seen >= 0 && save.molts > seen) at = now
    seen = save.molts
    veil(g, to => look(to, t, due(), short(seen), clamp(1 - (now - at) / POP)))
  },
  tip(g: Ctx) {
    if (hot && BOX[2]) note(g, [...full() ? [] : [pct(each()) + ' next molt'], pct(save.bulk) + ' of base damage and health', morph.n + ' this run'], BOX[0] - 3, B, true, true, undefined, true)
  },
}
