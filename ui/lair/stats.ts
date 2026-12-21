import { num, whole } from '../../core/math/num'
import { ARMED } from '../../data/game/quests'
import { extra, gain, level } from '../../core/save/save'
import type { Ctx } from '../../core/screen/canvas'
import { FIGHT, LIFE } from '../../data/dragonfly/fight'
import { CM, DEG, FLY, STAMINA } from '../../data/dragonfly/flight'
import { BASE, CAP, QUIET, STAT, type Stat } from '../../data/dragonfly/stats'
import { UI } from '../../data/look/palette'
import { ALSO, FLAT, levels, UPGRADES } from '../../data/lair/upgrades'
import { run } from '../../world/game/run'
import { formed } from '../../world/hunt/hunt'
import { note } from '../parts/note'
import { parts, sum } from '../text/sum'
import { text, width } from '../text/text'
import { before } from './rules'

export const WIDE = 176
const up = (v: number) => Math.ceil(v - 1e-9)
const flat = (s: Stat) => FLAT.filter(n => UPGRADES[n][0] === s).reduce((t, n) => t + gain(n) * level(n), 0)
const lift = (s: Stat) => s === 'speed' ? formed(run.sim.crew.length) : 0
const pace = (less = 0) => LIFE.mend - STAT.haste - less
type Row = [label: string, stat: Stat, value: (v: number, speed: number) => number, unit: string, hint: string]
const ALL: Row[] = [
  ['Damage', 'power', v => v, '', 'Damage per attack'],
  ['Attack speed', 'bite', v => v / FIGHT.bite, '/s', 'Attacks per second'],
  ['Health', 'health', v => v, '', 'Hit points'],
  ['Speed', 'speed', v => whole(FLY.top * v / CM), ' cm/s', 'Flying speed'],
  ['Turning', 'turn', (v, speed) => Math.round(Math.min(DEG * v, FLY.top * speed / FLY.pivot * 180 / Math.PI)), ' deg/s', 'How fast it turns'],
  ['Stamina', 'stamina', v => up(100 / STAMINA.drain * v), '', 'How long it can fly'],
  ['Rest', 'rest', v => up(STAMINA.regen * v), '%/s', 'Stamina regained per second of rest'],
  ['Mend', 'mend', v => v, '', ''],
  ['Armor', 'armor', v => v, '', 'Damage blocked per attack'],
  ['Dodge', 'dodge', v => Math.round(v * 100), '%', 'Chance to dodge an attack'],
]
const quiet = (s: Stat) => QUIET.includes(s) && STAT[s] <= BASE[s]
export const rows = (hot = '') => [false, true].flatMap(q => ALL.filter(r => quiet(r[1]) === q && (q ? UPGRADES[hot]?.[0] === r[1] || ALSO[hot]?.[0] === r[1] : (r[1] !== 'health' || !before(ARMED)) && (r[1] !== 'mend' || !before('mayfly')))))
  .map((r): Row => r[1] === 'mend' ? [r[0], r[1], r[2], `/${pace()}s`, `Health regained every ${pace()} seconds`] : r)
export const sways = (name = '') => !name || UPGRADES[name]?.[0] === 'haste' || ALL.some(r => r[1] === UPGRADES[name]?.[0])
export const shown = (i: number, v: number, speed: number) => (([, s, value, unit]) => num(value(v, speed) + lift(s)) + unit)(rows()[i])

export function stats(x: number, y: number, wide = WIDE) {
  let over = -1, on = false
  const plain = (i: number) => shown(i, STAT[rows()[i][1]], STAT.speed)
  return {
    hover(mx: number, my: number) {
      const i = mx >= x && mx < x + wide ? Math.floor((my - y - 4) / 10) : -1
      over = rows()[i] ? i : -1
      on = over >= 0 && mx >= x + wide - width(plain(over)) - 2
    },
    draw(g: Ctx, hot = '') {
      const [stat] = UPGRADES[hot] ?? [], next = level(hot) < levels(hot), also = ALSO[hot]
      const add = (s: Stat) => next ? (s === stat ? gain(hot) : 0) + (also?.[0] === s ? extra(hot) : 0) : 0, top = (s: Stat) => Math.min(STAT[s] + add(s), CAP[s] ?? Infinity), speed = top('speed')
      rows(hot).forEach(([label, s, value, plain], i) => {
        const fast = s === 'mend' && stat === 'haste', unit = fast ? `/${pace(add('haste'))}s` : plain, ry = y + 12 + i * 10, lit = fast || (s === stat || also?.[0] === s) && !(next && top(s) <= STAT[s]), more = lift(s), base = value(BASE[s], BASE.speed), now = value(top(s), speed) + more, was = value(STAT[s], STAT.speed) + more
        text(g, label, x, ry, lit ? UI.gold : i === over && !on ? UI.accent : UI.text)
        if (lit && +num(now - was)) return text(g, num(now) + unit, sum(g, parts(was, 0, now - was), x + wide, ry) - 5, ry, UI.gold, 'r')
        if (!(on && i === over && !lit && now !== base)) return text(g, num(now) + unit, x + wide, ry, lit && next ? UI.gold : UI.text, 'r')
        const fl = value(BASE[s] + flat(s), BASE.speed) - base + more
        sum(g, parts(base, now - base - fl, fl, unit), x + wide, ry)
      })
    },
    tip(g: Ctx) {
      if (over >= 0 && !on) note(g, [rows()[over][4]], x - 8, y + over * 10 + 1, true)
    },
  }
}
