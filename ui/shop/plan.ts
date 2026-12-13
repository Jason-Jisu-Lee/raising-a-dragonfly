import { shake } from '../../core/math/shake'

export const X = 4, Y = 40, PAD = 6, SW = 42, DX = X + SW + 2, DW = 134, BX = DX + DW + 2, LOW = 312
export const now = () => performance.now() / 1000, jig = (t = -9) => shake(now() - t, .24)
