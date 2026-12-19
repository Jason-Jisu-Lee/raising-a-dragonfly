import { back } from '../../ui/shop/skills'
import { toggle } from '../../audio/player/music'
import { sound } from '../../audio/player/sound'
import type { Scene } from '../../core/loop/scene'
import { progress } from '../../core/save/save'
import { rise } from './evolve'
import { opts, story, sure, title, top, ui } from './menus'
import { attack, fate, inspect, lair, omen, self } from './notices'
import { bound, skip } from './opening'
import { run } from './run'
import { G } from './state'

const DEV = import.meta.env.DEV
const onFly = (x: number, y: number) => [run.sim, ...run.sim.crew].find(m => Math.hypot(x - m.fly.x, y - m.fly.y + m.fly.h * .7) < 13) ?? null

export const input: Pick<Scene, 'hover' | 'click' | 'lift' | 'key' | 'unkey' | 'roll' | 'away' | 'leave'> = {
  leave: () => void (top() || G.fade > 0 || ui.hover(-9, -9)),
  away: () => void (story.on() || omen.on() || rise.on() || fate.on() || bound() || top() || G.fade > 0 || G.spot && G.spun >= 0 || G.train >= 0 || (run.paused = true)),
  lift: () => (ui.lift(), sure.lift()),
  unkey: k => void ((!k || k === back()) && ui.drop()),
  roll: d => top() ? top() === lair && lair.roll(d) : G.fade <= 0 && ui.roll(d),
  hover(x, y) {
    const was = G.hot
    G.me = null
    if (story.on() || fate.on() || omen.on() || rise.on() || bound()) return false
    if (top()) return top()!.hover(x, y)
    if (G.fade > 0) return title.hover(x, y)
    G.hot = null
    if (G.spot && G.spun >= 0) return false
    if (G.train >= 0) return !!(G.hot = run.sim.prey.at(x, y, was))
    const on = ui.hover(x, y)
    G.hot = ui.wall() ? null : run.sim.prey.at(x, y, was)
    G.me = on || G.hot ? null : onFly(x, y)
    return on || !!G.hot || !!G.me
  },
  click(x, y, b) {
    if (story.on()) return void (DEV && story.next())
    if (omen.on()) return void (DEV && omen.next())
    if (rise.on()) return void (DEV && rise.next())
    if (fate.on() || bound()) return
    if (top()) return top()!.click(x, y)
    if (G.fade > 0) return void title.click(x, y)
    if (G.spot && G.spun >= 0) return
    if (G.train >= 0) return sound('tired')
    if (ui.click(x, y, b) || inspect(run.sim.prey.at(x, y, G.hot))) return
    if (onFly(x, y)) progress('self'), self.open()
    else if (!run.paused) run.sim.mark = run.sim.herd.mark = null
  },
  key(k) {
    if (story.on()) return DEV && (k === 'Escape' ? story.skip() : story.next()), true
    if (omen.on()) return DEV && omen.next(), true
    if (rise.on()) return DEV && rise.next(), true
    if (fate.on()) return true
    if (bound()) return DEV && k === 'Escape' && skip(), true
    if (top()) return top()!.key(k)
    if (k === 'm') return toggle(), true
    if (G.fade > 0) return title.key(k)
    if (G.spot && G.spun >= 0 && k !== '1') return true
    if (G.train >= 0) return k === 'a' ? (G.hot ? attack(G.hot) : sound('tired'), false) : true
    if ((run.paused || run.sim.away && !run.sim.herd.onward) && (k === 's' || k >= '1' && k <= '9')) return true
    if (k >= '1' && k <= '9') return ui.cast(+k - 1), true
    if (k === 'a') return attack(G.hot), false
    if (k === 's') return run.sim.dart(), false
    if (k === 'Escape') ui.cancel() || opts.open(true)
    else if (k === 'p' || k === ' ') run.paused = !run.paused
    else return false
    return true
  },
}
