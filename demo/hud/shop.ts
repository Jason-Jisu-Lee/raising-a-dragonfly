import { sound } from '../../audio/player/sound'
import { save } from '../../core/save/save'
import type { Ctx } from '../../core/screen/canvas'
import { veil } from '../../ui/parts/veil'
import { card } from './card'
import { choose } from './ears'
import { hunt, LAIR, learn } from './goods'
import { flip, hit, now, st } from './kit'
import { one } from './one'
import { cast, mist } from './slots'
import { three } from './three'
import { two } from './two'

const VIEWS = [one, two, three], LIVE = /^(up|prey|slot|tab|head|menu|fold|open|show)/
let hot = '', opened = -9

export const busy = () => LIVE.test(hot) || hot === 'box' || st.aim

export function shop(g: Ctx, dt: number) {
  const was = hot
  hot = hit(st.mx, st.my)
  if (hot !== was && LIVE.test(hot)) sound(/^(up|prey|slot)/.test(hot) ? 'tap' : 'hover')
  if (hot === 'open') [st.shut, opened] = [false, now()]
  if (hot !== was && hot.startsWith('tab:') && !save.keep) st.shut = false
  if (!save.keep && !st.shut) {
    st.been ||= !!hot
    st.gone = st.been && !hot ? st.gone || now() : 0
    if (st.gone && now() - st.gone > .35) Object.assign(st, { shut: true, gone: 0, menu: false })
  }
  st.out = Math.max(0, Math.min(1, st.out + (st.shut ? dt : -dt) / .15))
  Object.assign(st, { pin: null, later: [], view: [0, 0, 0, 0, 0, 1] })
  veil(g, to => VIEWS[st.v](to, hot))
  if (st.pin && !st.out) card(g, st.pin)
  st.later.forEach(f => f(g))
  flip()
}

export function press(b: number) {
  hot = hit(st.mx, st.my)
  const [k, v] = hot.split(':')
  if (st.aim && k !== 'slot') return mist(st.mx, st.my, b)
  if (b || now() - opened < .4) return
  if (hot !== 'box') st.menu = hot === 'menu' && !st.menu
  if (k === 'slot') cast(+v)
  else if (k === 'up') learn(LAIR.flatMap(t => t.items).find(it => it.name === v)!)
  else if (k === 'prey') hunt(+v)
  else if (k === 'head') st.closed.has(v) ? st.closed.delete(v) : st.closed.add(v), st.top = Math.min(st.top, st.heads[v])
  else if (k === 'tab') Object.assign(st, st.v === 1 && v === st.tab && !st.shut ? { shut: true } : { tab: v, top: 0, shut: false })
  else if (k === 'fold') st.shut = true
  else if (k === 'open' || k === 'show') st.shut = false
  else if (k === 'box') choose()
}

export function roll(dy: number) {
  const [x, y, w, h, full, step] = st.view, inside = st.mx >= x && st.mx < x + w && st.my >= y && st.my < y + h
  if (!inside || full <= h) return false
  st.top = Math.max(0, Math.min(full - h, st.top + Math.sign(dy) * step))
  return true
}

export function key(k: string) {
  if (k >= '1' && k <= '4') cast(+k - 1)
  if (k === 'Escape') st.aim = st.menu = false
}
