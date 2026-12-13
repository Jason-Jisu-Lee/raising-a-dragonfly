import { shake } from '../../core/math/shake'
import { W } from '../../data/look/screen'

export const SW = 36, X = W - 4 - SW, Y = 48, PAD = 6, DX = X - 2, LOW = 312, KY = Y - 18, KX = X + SW - 13
export const now = () => performance.now() / 1000, jig = (t = -9) => shake(now() - t, .24)
