import { rgb } from '../../../core/screen/canvas'
import { BLUE, WING } from '../../../data/dragonfly/colors'

const tint = (hex: string, k: number) => '#' + rgb(hex).map(v => Math.round(k > 1 ? v + (255 - v) * (k - 1) : v * k).toString(16).padStart(2, '0')).join('')

export const LOOK = {
  fill: WING.fill, vein: WING.vein, abd: BLUE, abdDk: tint(BLUE, .42), tip: tint(BLUE, .28), thorax: tint(BLUE, .76), thoraxHi: tint(BLUE, 1.3),
  thoraxDk: tint(BLUE, .44), head: tint(BLUE, .68), eye: tint(BLUE, .36),
}

export type Look = typeof LOOK
