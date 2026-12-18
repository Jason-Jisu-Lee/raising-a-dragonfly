import type { Board } from './board'

export function baked(b: Board, rows: string[], tones: string[]) {
  rows.forEach((row, y) => {
    let x = 0
    for (const run of row.split(' ')) {
      const n = +run.slice(1)
      if (run[0] !== 'z') for (let k = 0; k < n; k++) b.set(x + k, y, tones[parseInt(run[0], 36)])
      x += n
    }
  })
}
