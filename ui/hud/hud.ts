import { silent, toggle } from '../../audio/player/music'
import { sound } from '../../audio/player/sound'
import { short } from '../../core/math/num'
import type { Ctx } from '../../core/screen/canvas'
import { instore } from '../../core/save/armed'
import { save } from '../../core/save/save'
import { DEMO } from '../../data/game/demo'
import { QUESTS, REVEAL } from '../../data/game/quests'
import { UNKNOWN } from '../../data/game/unknown'
import { UI } from '../../data/look/palette'
import { H, W } from '../../data/look/screen'
import type { Sim } from '../../world/hunt/sim'
import { blood } from '../blood/blood'
import { gain } from '../blood/gain'
import { cools } from '../cool/cool'
import { demoButton } from '../demo/button'
import { evolveButton } from '../evolve/button'
import { devConsole, type Tool } from '../dev/console'
import { recallButton, SPOT } from '../recall/button'
import { nav } from '../nav/nav'
import { note } from '../parts/note'
import { ribbon } from '../parts/ribbon'
import { veil } from '../parts/veil'
import { soundBox } from '../nav/sound'
import { pop } from '../quest/pop'
import { bonus } from '../rare/bonus'
import { flash, life, owing } from '../hint/life'
import { lit, owed, quest, since } from '../quest/quest'
import { text, width } from '../text/text'
import { picker } from '../track/picker'
import { shopRail } from '../shop/shop'
import { now } from '../track/track'

const TRACK = W - 94, GATE = QUESTS.findIndex(q => q.kind === 'lair'), age = () => save.quest > GATE ? 9 : save.quest === GATE ? since() - REVEAL : -1

export function hud(pause: () => void, options: () => void, recall: () => void, stay: () => void, buy: () => void, tools: (Tool | null)[], learned: (name: string) => void, about: () => void, reading: () => boolean, evolve: () => void) {
  const bar = nav([toggle, about, pause, options]), levels = soundBox((x, y) => !bar.at(x, y)), songs = picker(TRACK), home = recallButton(recall, stay), dev = devConsole(tools), shop = shopRail(buy, learned), cd = cools(), kills = bonus(), dread = ribbon(UNKNOWN.say, UI.foe, UNKNOWN.stay), end = ribbon(DEMO.say, UI.gold, DEMO.stay), demo = demoButton(end.begin), evo = evolveButton(evolve), parts = [levels, songs, bar, home, demo, evo, cd], change = gain()
  let exact = false, out = false
  const live = (p: typeof parts[number]) => p === home ? age() >= 0 && !instore() : p === evo ? evo.on() : p !== demo || demo.on()
  return {
    balk: shop.balk,
    roll: shop.roll,
    cast: shop.cast,
    spot: shop.spot,
    icon: bar.at,
    cancel: shop.cancel,
    warn: dread.begin,
    hover(x: number, y: number) {
      const held = dev.hover(x, y)
      if (held) x = y = -9
      const all = parts.map(p => live(p) && p.hover(x, y)), lid = levels.open() || all[1], on = [...all, lid ? shop.hover(-9, -9) : shop.hover(x, y)].some(Boolean)
      exact = !kills.hover(x, y) && !held && !cd.on() && x < 72 && y < 28
      if (levels.open()) songs.shut()
      return on || held
    },
    click: (x: number, y: number, b = 0) => dev.click(x, y) || [levels, songs].some(p => p.click(x, y)) && !shop.click(-9, -9) || shop.click(x, y) || parts.slice(2).some(p => live(p) && p.click(x, y)) || shop.place(x, y, b),
    lift: () => (dev.lift(), home.lift()),
    draw(g: Ctx, paused: boolean, sim?: Sim, born = 9) {
      const u = age()
      if (u >= 0 && u < .3 && !out) sound('cork')
      out = u >= 0
      const shown = save.blood - owed() - owing(), edge = blood(g, shown, exact, lit() || flash()), room = kills.draw(g, edge + 6)
      if (sim) cd.draw(g, sim, 24 + width(short(Math.round(shown), true)) + room)
      change(g, shown, edge + 6 + room, 19)
      life(g, edge)
      quest(g, born)
      if (sim) shop.draw(g, sim)
      bar.draw(g, paused, silent(), reading())
      now(g, TRACK)
      if (out && !instore()) veil(g, to => pop(to, u, home.draw, SPOT))
      if (demo.on()) demo.draw(g)
      if (evo.on()) evo.draw(g)
      songs.draw(g)
      levels.draw(g)
      if (exact) note(g, ['Lifeblood'], edge + 6, 6)
      cd.tip(g)
      kills.tip(g)
      shop.tips(g)
      end.draw(g, paused)
      dread.draw(g, paused)
      dev.draw(g)
      if (paused) text(g, 'Paused', W / 2, H / 2 + 7, UI.text, 'c', UI.panel, 2)
    },
  }
}
