import { H, W } from '../../data/look/screen'
import type { Board } from './board'

export function baked(b: Board, rows: string[], tones: string[], swap?: (x: number, y: number, t: number) => string | undefined) {
  rows.forEach((row, y) => {
    let x = 0
    for (const run of row.split(' ')) {
      const n = +run.slice(1)
      if (run[0] !== 'z') for (let k = 0, t = parseInt(run[0], 36); k < n; k++) b.set(x + k, y, swap?.(x + k, y, t) ?? tones[t])
      x += n
    }
  })
}

export function shore(runs: number[][]) {
  const m = new Uint8Array(W * H).fill(1)
  runs.forEach((r, y) => {
    for (let i = 0; i < r.length; i += 2) m.fill(0, y * W + r[i], y * W + r[i + 1])
  })
  return m
}
