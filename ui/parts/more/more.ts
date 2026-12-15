import type { Ctx } from '../../../core/screen/canvas'
import { caps } from './caps'
import { chevrons } from './chevrons'

export function more(...at: [g: Ctx, x: number, y: number, w: number, h: number, top: number, full: number]) {
  caps(...at)
  chevrons(...at)
}
