import type { Ctx } from '../../core/screen/canvas'
import TABS from '../../data/lair/list.json'
import { TAB, UI } from '../../data/look/palette'
import { demand } from '../parts/demand'
import { area, keyed, keys } from '../text/keyed'
import { text, width } from '../text/text'
import { wrap } from '../text/wrap'
import { fill } from './fill'

type Item = { name: string; text: string }
export type Word = [x: number, y: number, w: number, h: number, low: number, help: string]

export const MANUAL = /^manual\. /
const WARN = /^\{(.*)\}$/, HUE = new Map(TABS.flatMap(t => t.items.map(it => [it.name, TAB[t.name]] as const)))
export const hue = (name: string) => HUE.get(name) ?? UI.gold
export const rows = (it: Item, wide: number) => fill(it.name, it.text).replace(MANUAL, '').split('. ').flatMap(s => {
  const red = WARN.test(s), t = s.replace(WARN, '$1')
  return wrap(t.charAt(0).toUpperCase() + t.slice(1), wide).map(l => [l, red] as const)
})
const from = (it: Item) => 194 + +MANUAL.test(it.text) * 12

export function words(it: Item | undefined, x: number, wide: number): Word[] {
  const lines = it ? rows(it, wide).map(([l]) => l) : []
  return lines.flatMap((l, i) => keys(l).map(([at, w, , help]) => [...area(at, w, x, from(it!) + i * 11), from(it!) + lines.length * 11 - 5, help] as Word))
}

export function about(g: Ctx, pick: Item, x: number, wide: number, owned = false, needs = '', mx = -1, my = -1) {
  const lines = rows(pick, wide), top = from(pick)
  text(g, pick.name, x, 178, hue(pick.name))
  if (owned) text(g, '(Owned)', x + width(pick.name) + 4, 178, UI.accent)
  if (MANUAL.test(pick.text)) text(g, 'Manual', x, 190, UI.ally)
  lines.forEach(([line, red], i) => keyed(g, line, x, top + i * 11, red ? UI.foe : UI.text, mx, my))
  if (needs) demand(g, needs, x, top + lines.length * 11 - 3)
}
