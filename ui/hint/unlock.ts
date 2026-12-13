import type { Ctx } from '../../core/screen/canvas'
import { NEWS as N } from '../../data/game/hints'
import { banner } from '../parts/banner'

export const unlocked = (g: Ctx, u: number) => banner(g, N.title, N.lines, u, N.hold)
