import { sound } from '../../audio/player/sound'
import { clamp } from '../../core/math/clamp'
import { afford, buy as learn, progress, save, store } from '../../core/save/save'
import type { Ctx } from '../../core/screen/canvas'
import { NEWS } from '../../data/game/hints'
import { QUESTS } from '../../data/game/quests'
import { GOALS, SLIDE, SPECIAL } from '../../data/lair/open'
import { UI } from '../../data/look/palette'
import { H, W } from '../../data/look/screen'
import { G } from '../../world/game/state'
import type { Sim } from '../../world/hunt/sim'
import { noted, novel, spot } from '../lair/fresh'
import { full, listed, needs, seen, short } from '../lair/rules'
import { veil } from '../parts/veil'
import { since } from '../quest/quest'
import { upgradeCard } from './card'
import { drawer, IN, PITCH } from './drawer'
import { glide } from './glide'
import { menu } from './menu'
import { DX, jig, KY, now, SW, Y } from './plan'
import { coming, preyCards } from './prey'
import type { Look } from './row'
import { skills } from './skills'
import { tabName, tabs } from './tabs'
import { bill, upgrade } from './upgrade'
import { zones } from './zones'

const PREY = 'Prey', OPEN = QUESTS.findIndex(q => q.gives && q.kind === 'ladybug'), POP = .22, GLOW = 1.9, DIM = 3.4, SEE = .6, HIDE = .15, AIM = .08, LOOK = .1, READ = 1, SWAP = /^(fold|show)$/
type Entry = [string, Look, number]

export function shopRail(buy: (all?: boolean) => void, learned: (name: string) => void) {
  const z = zones(), prey = preyCards(buy), acts = skills(), box = menu(() => lair), flow = glide(PITCH)
  let slid = -9, on = PREY, top = 0, view = [0, 0], hot = '', held = false, up = save.keep, been = false, gone = 0, came = 0, mx = -1, my = -1, lair = save.quest > OPEN, last = save.quest, known = last, open = ['', 0] as [string, number], born = -9, popped = 0, fresh = -9, heard = false, spied = false, bx = DX, nudged = '', nudge = -9, shut = false, sim: Sim | null = null, lit: number[][] = []
  const names = () => [...save.fed && !(G.news >= 0 && G.news < NEWS.wait) ? [PREY] : [], ...lair ? listed(0, false).map(t => t.name) : []]
  const tab = (n = names()) => n.includes(on) ? on : n[0]
  const rank = () => wares(tab()).filter(it => !it.off && seen(0, tab(), it) && (save.all || !full(it.name)))
    .sort((a, b) => save.cheap && (bill(a.name) ?? Infinity) - (bill(b.name) ?? Infinity) || 0)
  let rows: ReturnType<typeof rank> = []
  const arrange = () => void (rows = rank()), reopen = () => void (up || (up = true, arrange())), show = (n: string) => ([on, top, up] = [n, 0, true], arrange())
  const wares = (n: string) => listed(0, false).find(t => t.name === n)?.items ?? []
  const late = (i: number) => (i - +(names()[0] === PREY)) * POP, age = () => now() - born
  const rowY = (i: number) => Math.max(Y + IN, Y + IN + i * PITCH - top), stuck = () => !!sim?.away && !sim.herd.onward
  const purchase = (i: number) => {
    const it = rows[i], c = bill(it.name), rare = SPECIAL.includes(it.name)
    if (now() - slid < SLIDE) return
    if (short(it.name).length || !c || !afford(c)) return void ([nudged, nudge] = [it.name, now()], sound('tired'))
    learn(it.name), noted(it.name), sound('buy'), progress(GOALS[it.name] ?? '', rare), store(), learned(it.name)
    if (!save.all && full(it.name)) arrange(), [hot, slid] = ['', now()]
  }
  return {
    balk: prey.balk,
    wall: () => held && !hot.startsWith('slot'),
    cast: acts.cast,
    spot: acts.spot,
    place: acts.place,
    cancel: acts.cancel,
    lift: () => acts.up(hot),
    drop: () => acts.lift(false),
    roll(d: number) {
      if (!/^(list|more|up|prey|lock|all)/.test(hot) || view[1] <= view[0]) return false
      top = clamp(top + d * PITCH, 0, view[1] - view[0])
      return true
    },
    hover(x: number, y: number) {
      const was = hot
      ;[mx, my, hot] = [x, y, z.at(x, y)]
      acts.move(hot, x, y)
      const [k, v] = hot.split(':'), moved = hot !== was && !(SWAP.test(hot) && SWAP.test(was))
      if (moved && (k === 'up' || k === 'prey' || k === 'all' || k === 'slot' && acts.owns(+v))) sound('tap')
      if (moved && /^(tab|menu|fold|show)$/.test(k)) sound('hover')
      if (moved) came = now()
      if (k === 'tab' && !save.keep && (up ? v !== tab() && now() - came > AIM : moved)) show(v)
      if (k === 'up' && now() - came >= LOOK && rows[+v]) noted(rows[+v].name)
      box.hover(x, y)
      held = prey.hover(k === 'prey' ? +v : -1, x, y) || !!hot
      been ||= held
      gone = !save.keep && up && been && !held ? gone || now() : 0
      return held
    },
    click(x: number, y: number) {
      const [k, v] = (hot = z.at(x, y)).split(':'), was = box.shown()
      if (stuck()) return !!hot
      if (k !== 'box') box.set(false)
      if (!hot) return false
      if (k === 'box') box.click() && (top = 0, arrange())
      else if (k === 'menu') box.set(!was)
      else if (k === 'fold' && !up) shut = true
      else if (k === 'fold' || k === 'tab' && v === tab() && up && save.keep) [up, been] = [false, true]
      else if (k === 'show') shut = false, reopen()
      else if (k === 'tab') show(v)
      else if (k === 'slot') acts.press(+v, x, y)
      else if (k === 'prey') prey.click(+v)
      else if (k === 'lock') prey.click(+v + prey.cards())
      else if (k === 'all') prey.every()
      else if (k === 'up') purchase(+v)
      return true
    },
    draw(g: Ctx, live: Sim) {
      z.flip()
      acts.watch(sim = live)
      if (!!G.spot !== spied && (spied = !!G.spot)) [up, been] = [false, true], box.set(false)
      if (G.news < 0) heard = false
      else if (G.news >= NEWS.wait && !heard) [heard, fresh, shut, up, been] = [true, now(), false, true, false], sound('cork')
      if (save.quest <= OPEN) lair = false
      else if (!lair && (last !== OPEN || since() >= 0)) [lair, born, popped, up, been, shut] = [true, last === OPEN ? now() : -9, 0, up || last === OPEN, been && last !== OPEN, false]
      if (lair || save.quest <= OPEN) last = save.quest
      const all = names(), u = age(), p = now() - fresh, fed = tab(all) === PREY
      lit = []
      if (known !== save.quest) known = save.quest, save.fed && spot()
      if (open[0] !== (up ? tab(all) : '')) now() - open[1] >= READ && wares(open[0]).forEach(it => noted(it.name)), open = [up ? tab(all) : '', now()]
      if (!all.length) return
      if (!held) arrange()
      top = flow(hot, top, view[1] - view[0])
      if (gone && now() - gone > HIDE) [up, gone] = [false, 0], box.set(false)
      for (; popped < Math.min(all.length - +(all[0] === PREY), u / POP + 1 | 0); popped++) sound('cork')
      veil(g, to => {
        if (up) z.add('rail', DX, KY, SW + 2, Y - KY)
        if (!shut) lit.push(tabs(to, z, all.filter((n, i) => n === PREY || u >= late(i)).map((n, i) => [n, n === PREY ? p : u - late(i), n === tab() && up || (n === PREY ? p : u) < GLOW ? UI.gold : hot === 'tab:' + n ? UI.border : UI.line, wares(n).some(it => novel(it.name))])))
        if (up) {
          const looks = fed ? [...prey.whole() ? [['all', prey.all(hot === 'all'), 0] as Entry] : [], ...coming().slice(0, prey.cards()).map((_, i): Entry => ['prey:' + i, prey.look(i, hot === 'prey:' + i), prey.jig(i)])]
            : rows.map((it, i): Entry => ['up:' + i, upgrade(it.name, hot === 'up:' + i), it.name === nudged ? jig(nudge) : 0])
          const [t, h, f, w] = drawer(to, z, looks, fed ? coming().slice(prey.cards()).map((_, i) => prey.jig(i + prey.cards())) : [], top)
          ;[top, view, bx] = [t, [h, f], DX - w]
          lit.push([bx, Y, w, h + IN * 2])
        }
        lit.push(box.keys(to, z, hot, up, shut), acts.draw(to, z, hot))
      })
      acts.shine(g)
    },
    tips(g: Ctx) {
      const p = now() - fresh, u = Math.min(age(), p), dim = DIM + +(u === p) * NEWS.dark, [k, v] = hot.split(':'), it = rows[+v], c = it && bill(it.name)
      acts.over(g, hot, mx, my)
      if (!names().length) return
      if (u < dim) {
        g.save()
        g.beginPath()
        g.rect(0, 0, W, H)
        for (const [x, y, w, h] of lit.filter(r => r.length)) g.rect(x, y, w, h)
        g.clip('evenodd')
        g.globalAlpha = clamp(Math.min(u / .4, (dim - u) / .5)) * SEE
        g.fillStyle = UI.night
        g.fillRect(0, 0, W, H)
        g.restore()
      }
      if (k === 'tab') tabName(g, v, names().indexOf(v))
      if (up && tab() === PREY) prey.over(g, bx - 2, i => rowY(i + +prey.whole()), mx, my)
      else if (up && k === 'up' && it) veil(g, to => upgradeCard(to, it, tab() === 'Anatomy', bx - 2, rowY(+v) - 2, c, afford(c), short(it.name).length ? needs(it.name) : ''))
      box.draw(g, z)
    },
  }
}
