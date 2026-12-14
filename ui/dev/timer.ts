import { clock } from '../../core/math/clock'
import { save } from '../../core/save/save'
import type { Ctx } from '../../core/screen/canvas'
import { UI } from '../../data/look/palette'
import { W } from '../../data/look/screen'
import { text } from '../text/text'

export const timer = (g: Ctx, being: number) => text(g, `Total ${clock(save.time)}   Run ${clock(save.lap)}   Being ${being < 0 ? 'off' : clock(being)}`, W - 6, 7, UI.text, 'r', UI.panel)
