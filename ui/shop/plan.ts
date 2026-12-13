import { shake } from '../../core/math/shake'
import { W } from '../../data/look/screen'

export const SW = 42, X = W - 4 - SW, Y = 40, PAD = 6, DX = X - 2, LOW = 312
export const now = () => performance.now() / 1000, jig = (t = -9) => shake(now() - t, .24)
