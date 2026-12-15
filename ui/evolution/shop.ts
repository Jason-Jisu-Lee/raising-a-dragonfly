import { sound } from '../../audio/player/sound'
import { save } from '../../core/save/save'
import type { Ctx } from '../../core/screen/canvas'
import { build } from '../../data/evolution/tree'
import { DEMO } from '../../data/game/demo'
import { ep } from '../../data/game/evolve'
import { hovered } from '../parts/hovered'
import { side as turn } from '../parts/side'
import { card, marks } from './card'
import { end, FADE, pick } from './end'
import { can, flip, fresh, hit, now, press, root } from './kit'
import { lanes } from './lanes'
import { back, side } from './side'

const KEYS = ['Escape', 'Enter', ' ']

export function evolution() {
  const tree = build()
  let s = fresh(0), shown = false, mx = -1, my = -1, began = 0, sel = -1, then: ((i?: number) => void) | undefined
  const hot = () => DEMO.blur ? '' : hit(mx, my)
  const leave = (i?: number) => then ? (shown = false, then(i)) : press(s, tree, 'go')
  const choose = (i: number) => (sound('tap'), leave(i))
  const ready = () => now() - began >= FADE
  return {
    tree,
    state: () => s,
    shown: () => shown,
    open(done?: (i?: number) => void, points = ep(save.earned)) {
      ;[s, shown, began, sel, then] = [fresh(points), true, now(), -1, done]
    },
    hover(x: number, y: number) {
      ;[mx, my] = [x, y]
      if (DEMO.blur) return (sel = hovered(ready() ? pick(x, y) : -1, sel)) >= 0
      const id = hot(), n = tree.by[id]
      return id === 'go' || !!n && (can(s, n) || root(id))
    },
    click() {
      if (DEMO.blur) return void (ready() && pick(mx, my) >= 0 && choose(pick(mx, my)))
      const id = hot()
      if (id === 'go') leave()
      else press(s, tree, id)
    },
    key(k: string) {
      const d = turn(k)
      if (!DEMO.blur) KEYS.includes(k) && leave()
      else if (d && ready()) sel = hovered(sel < 0 ? +(d > 0) : (sel + d + 2) % 2, sel)
      else if ((k === 'Enter' || k === ' ') && sel >= 0) choose(sel)
      return true
    },
    draw(g: Ctx) {
      if (!shown) return
      const id = hot()
      back(g, s)
      lanes(g, s, tree, id)
      side(g, s, id, now())
      if (DEMO.blur) end(g, now() - began, sel)
      else marks(g, s, tree, id), card(g, s, tree, id, mx, my)
      flip()
    },
  }
}
