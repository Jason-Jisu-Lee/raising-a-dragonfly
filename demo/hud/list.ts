import type { Ctx } from '../../core/screen/canvas'
import { items, locks, wild } from './goods'
import { bar, clip, st, zone } from './kit'
import { prey, up } from './look'
import { locks as padlocks, tall, TALL } from './rows'

const PITCH = TALL + 2
const full = () => st.tab === 'Prey' ? wild().length * PITCH - 2 + (locks() ? 19 : 0) : items(st.tab).length * PITCH - 2
export const fit = (most: number) => Math.min(most, full() + 10)

export function list(g: Ctx, x: number, y: number, w: number, h: number, hot: string, cx: number) {
  const fed = st.tab === 'Prey', ups = fed ? [] : items(st.tab), ws = fed ? wild() : [], n = fed ? ws.length : ups.length, f = full(), rw = f > h ? w - 5 : w
  st.view = [x, y, w, h, f, PITCH]
  st.top = Math.max(0, Math.min(st.top, f - h))
  clip(g, x, y, w, h, () => {
    for (let i = 0; i < n; i++) {
      const ry = y + i * PITCH - st.top, id = fed ? 'prey:' + i : 'up:' + ups[i].name, on = hot === id
      if (ry + TALL <= y || ry >= y + h) continue
      zone(id, x, ry, rw, TALL, y, y + h)
      tall(g, fed ? prey(ws[i], i, on) : up(ups[i], on), x, ry, rw, on)
      if (on) st.pin = fed ? { x: cx, y: Math.max(ry, y), w: ws[i] } : { x: cx, y: Math.max(ry, y), it: ups[i], table: st.tab === 'Anatomy' }
    }
    if (fed && locks()) padlocks(g, locks(), x, y + n * PITCH - st.top)
  })
  bar(g, x + w - 2, y, h, f)
}
