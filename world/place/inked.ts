import type { Board } from './board'

const WIDE = 4096, PAD = 64

export function inked(b: Board, ink: string, draw: (c: Board) => void, floor = 1e9) {
  const pix = new Map<number, string>(), set = (x: number, y: number, col: string) => void pix.set((y + PAD) * WIDE + x + PAD, col)
  const at = (i: number): [number, number] => [i % WIDE - PAD, Math.floor(i / WIDE) - PAD]
  draw({
    ...b, set, dim() {}, cast() {},
    art(rows, x, y, key, flip = false) {
      rows.forEach((row, j) => [...row].forEach((ch, i) => key[ch] && set(x + (flip ? row.length - 1 - i : i), y + j, key[ch])))
    },
  })
  for (const i of pix.keys()) for (const d of [-1, 1, -WIDE, WIDE]) if (!pix.has(i + d) && at(i + d)[1] <= floor) b.set(...at(i + d), ink)
  for (const [i, col] of pix) b.set(...at(i), col)
}
