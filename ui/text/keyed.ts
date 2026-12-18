import type { Ctx } from '../../core/screen/canvas'
import { BLEED } from '../../data/dragonfly/fight'
import { UI } from '../../data/look/palette'
import { text, width } from './text'

const KEYS: [RegExp, string][] = [[/(?<=\()additive(?=\))/g, 'Value gained is added to the total\nIt does not stack with other values gained multiplicatively\ni.e. Dart + Ambush bonus is calculated as (x2 + x2), not (x2 * x2)'], [/(?<=\()Flat(?=\))/g, 'Added after modification'], [/(?<=\()multiplicative(?=\))/g, 'Value gained is multiplied to the total'], [/\bLB\b/g, 'Lifeblood'], [/\bbleed(s|ing)\b/g, `Loses ${Math.round(BLEED.share * 100)}% health every second`]]
const scan = (line: string) => KEYS.flatMap(([find, help]) => [...line.matchAll(find)].map(m => [width(line.slice(0, m.index)) + 1, width(m[0]), m[0], help] as const)), found = new Map<string, ReturnType<typeof scan>>()

export const keys = (line: string) => found.get(line) ?? (found.size > 400 && found.clear(), found.set(line, scan(line)).get(line)!)
export const area = (at: number, w: number, x: number, y: number) => [x + at - 2, y - 9, w + 4, 12]

export function keyed(g: Ctx, line: string, x: number, y: number, col: string, mx = -1, my = -1) {
  text(g, line, x, y, col)
  for (const [at, w, word] of keys(line)) {
    const [bx, by, bw, bh] = area(at, w, x, y)
    text(g, word, x + at, y, mx >= bx && mx < bx + bw && my >= by && my < by + bh ? UI.text : UI.gold)
  }
}
