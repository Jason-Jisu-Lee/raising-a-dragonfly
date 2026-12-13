import type { Ctx } from '../../core/screen/canvas'
import { H } from '../../data/look/screen'
import { dialog } from '../../ui/parts/dialog'
import { GO, KEEP, KEEPING, LOSING, NO, TITLE, earned, facts, gain, lose } from './words'

const TOP = 240

export function classic(shut: (i: number) => void) {
  const d = dialog()
  let any = false, lift = 0
  return {
    open() {
      const f = facts(), lines = [TITLE, '', earned(f), gain(f), '', LOSING, ...lose(f), '', KEEPING, ...KEEP]
      d.open(lines, [[GO, () => shut(0)], [NO, () => shut(1)]])
      lift = (H - lines.length * 12 - 36 >> 1) - TOP
      any = false
    },
    hover: (x: number, y: number) => void (any = d.hover(x, y - lift)),
    click: (x: number, y: number) => d.click(x, y - lift),
    key(k: string) {
      if (k === 'Enter' && !any) d.key('ArrowRight')
      any ||= k.startsWith('Arrow')
      d.key(k)
    },
    draw(g: Ctx, dy: number) {
      g.translate(0, lift + dy)
      d.draw(g)
      g.setTransform(1, 0, 0, 1, 0, 0)
    },
  }
}
