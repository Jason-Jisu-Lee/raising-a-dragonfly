import { UI } from '../../../data/look/palette'
import { picker, type Item } from '../../parts/menu'
import { text, width } from '../../text/text'
import { EDGE } from './ink'

const GAP = 20, TALL = 16

export function row(items: Item[]) {
  const xs = () => {
    let x = 2
    return items.map(it => (x += width(it.label) + GAP) - width(it.label) - GAP)
  }
  const p = picker(items, () => xs().map((x, i) => [x - GAP / 2, 0, width(items[i].label) + GAP, TALL]), (g, sel) => xs().forEach((x, i) => text(g, items[i].label, x, 11, i === sel ? UI.gold : UI.text, undefined, EDGE)))
  return {
    get w() {
      return xs().at(-1)! + width(items.at(-1)!.label) + 2
    },
    h: TALL,
    ...p,
    key: (k: string) => p.key(k === 'ArrowRight' || k === 'd' ? 'ArrowDown' : k === 'ArrowLeft' || k === 'a' ? 'ArrowUp' : k),
  }
}
