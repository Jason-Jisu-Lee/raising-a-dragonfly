import { save } from '../../core/save/save'
import type { Ctx } from '../../core/screen/canvas'
import { build } from '../../data/evolution/tree'
import { DEMO } from '../../data/game/demo'
import { ep } from '../../data/game/evolve'
import { card, marks } from './card'
import { end } from './end'
import { can, flip, fresh, hit, now, press, root } from './kit'
import { lanes } from './lanes'
import { back, side } from './side'

const KEYS = ['Escape', 'Enter', ' ']

export function evolution() {
  const tree = build()
  let s = fresh(0), shown = false, mx = -1, my = -1, began = 0, then: (() => void) | undefined
  const hot = () => DEMO.blur ? '' : hit(mx, my)
  const leave = () => then ? (shown = false, then()) : press(s, tree, 'go')
  return {
    tree,
    state: () => s,
    shown: () => shown,
    open(done?: () => void, points = ep(save.earned)) {
      ;[s, shown, began, then] = [fresh(points), true, now(), done]
    },
    hover(x: number, y: number) {
      ;[mx, my] = [x, y]
      const id = hot(), n = tree.by[id]
      return id === 'go' || !!n && (can(s, n) || root(id))
    },
    click() {
      const id = hot()
      if (id === 'go') leave()
      else press(s, tree, id)
    },
    key(k: string) {
      if ((import.meta.env.DEV || !DEMO.blur) && KEYS.includes(k)) leave()
      return true
    },
    draw(g: Ctx) {
      if (!shown) return
      const id = hot()
      back(g, s)
      lanes(g, s, tree, id)
      side(g, s, id, now())
      if (DEMO.blur) end(g, now() - began)
      else marks(g, s, tree, id), card(g, s, tree, id, mx, my)
      flip()
    },
  }
}
