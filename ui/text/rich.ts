import type { Ctx } from '../../core/screen/canvas'
import { TINT } from '../../data/game/info'
import { UI } from '../../data/look/palette'
import { text, width } from './text'

type Word = [string, string][]

const LINE = 12, GAP = 5, HANG = 6, made = new Map<string, Word[][]>(), wide = (w: Word) => w.reduce((s, [t]) => s + width(t) + 1, -1)

export const bare = (str: string) => str.replace(/\{(\w:)?|\}/g, '')

function rows(str: string, max: number) {
  const key = max + str, hit = made.get(key)
  if (hit) return hit
  const words: Word[] = [[]], out: Word[][] = [[]]
  for (const m of str.matchAll(/\{(?:(\w):)?([^}]*)\}|[^{]+/g)) (m[2] ?? m[0]).split(' ').forEach((part, i) => {
    if (i) words.push([])
    if (part) words.at(-1)!.push([part, m[2] === undefined ? UI.text : TINT[m[1] ?? 'g']])
  })
  let x = 0
  for (const w of words.filter(w => w.length)) {
    const fits = !x || x + GAP + wide(w) <= max - (out.length > 1 ? HANG : 0)
    if (!fits) out.push([]), x = 0
    out.at(-1)!.push(w)
    x += (x ? GAP : 0) + wide(w)
  }
  made.set(key, out)
  return out
}

export function rich(g: Ctx | null, str: string, x: number, y: number, max: number, edge?: string) {
  const list = rows(str, max)
  if (g) list.forEach((row, k) => {
    let at = x + (k ? HANG : 0)
    for (const w of row) {
      for (const [t, col] of w) text(g, t, at, y + k * LINE, col, undefined, edge), at += width(t) + 1
      at += GAP - 1
    }
  })
  return y + list.length * LINE
}
