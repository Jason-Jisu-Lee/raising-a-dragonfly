import type { Board } from './board'

const WIDE = 4096, PAD = 64

export function inked(b: Board, ink: string, draw: (c: Board) => void, drop = 0) {
  const pix = new Map<number, string>(), set = (x: number, y: number, col: string) => void pix.set((y + PAD) * WIDE + x + PAD, col)
  const at = (i: number): [number, number] => [i % WIDE - PAD, Math.floor(i / WIDE) - PAD]
  draw({
    ...b, set, dim() {}, cast() {},
    art(rows, x, y, key, flip = false) {
      rows.forEach((row, j) => [...row].forEach((ch, i) => key[ch] && set(x + (flip ? row.length - 1 - i : i), y + j, key[ch])))
    },
  })
  const edge = new Set<number>()
  for (const i of pix.keys()) for (const d of [-1, 1, -WIDE, WIDE]) if (!pix.has(i + d)) edge.add(i + d)
  if (drop) for (const i of [...pix.keys(), ...edge]) b.dim(at(i)[0] + drop, at(i)[1] + drop + 1)
  for (const i of edge) b.set(...at(i), ink)
  for (const [i, col] of pix) b.set(...at(i), col)
}
