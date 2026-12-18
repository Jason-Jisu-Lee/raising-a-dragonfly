import '../core/boot/main'
import { restart, run } from '../world/game/run'
import { G } from '../world/game/state'
import type { Board } from '../world/place/board'
import { remake } from '../world/place/place'
import { SEAS, TONES } from './seas'

G.fade = 0

const T = TONES, RAMPS = [[T[0], T[2], T[4], T[6], T[8], T[10]], [T[0], T[1], T[3], T[5], T[7], T[9], T[11]], [T[0], T[12], T[13], T[14]], [T[0], T[15]]]

const paint = (rows: string[]) => (b: Board) => rows.forEach((row, y) => {
  let x = 0
  for (const run of row.split(' ')) {
    const n = +run.slice(1)
    if (run[0] !== 'z') for (let k = 0; k < n; k++) b.set(x + k, y, T[parseInt(run[0], 36)])
    x += n
  }
})

const sea = (n: number) => () => {
  Object.assign(globalThis, { sea: n ? { water: [T[0], T[2], T[4], T[6], T[10]], ramps: RAMPS, paint: paint(SEAS[n - 1]) } : undefined })
  remake()
  restart(false, true)
}

const SHOWS: Record<string, () => void> = {
  'Now': sea(0),
  '1. Flat bands': sea(1),
  '2. Reflections': sea(2),
  '3. Lit surface': sea(3),
}

Object.assign(globalThis, {
  show(name: string) {
    run.paused = false
    SHOWS[name]()
  },
})
