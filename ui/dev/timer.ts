import { clock } from '../../core/math/clock'
import { save } from '../../core/save/save'
import { QUESTS } from '../../data/game/quests'
import { UNKNOWN } from '../../data/game/unknown'
import type { Ctx } from '../../core/screen/canvas'
import { UI } from '../../data/look/palette'
import { W } from '../../data/look/screen'
import { text } from '../text/text'

export const timer = (g: Ctx) => text(g, `Total ${clock(save.time)}   Run ${clock(save.lap)}   Being ${!UNKNOWN.off && save.quest > QUESTS.findIndex(q => q.kind === UNKNOWN.after) ? clock(Math.max(0, UNKNOWN.at - save.lap)) : 'off'}`, W - 6, 7, UI.text, 'r', UI.panel)
