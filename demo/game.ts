import '../core/boot/main'
import { H, W } from '../data/look/screen'
import { restart, run } from '../world/game/run'
import { G } from '../world/game/state'
import { remake } from '../world/place/place'
import { SHORES } from './shores'

G.fade = 0

function mask(rows: number[][]) {
  const m = new Uint8Array(W * H).fill(1)
  rows.forEach((r, y) => {
    for (let i = 0; i < r.length; i += 2) m.fill(0, y * W + r[i], y * W + r[i + 1])
  })
  return m
}

const shore = (n: number) => () => {
  Object.assign(globalThis, { shore: n ? mask(SHORES[n - 1]) : undefined })
  remake()
  restart(false, true)
}

const SHOWS: Record<string, () => void> = {
  'Now': shore(0),
  '1. Smooth curve': shore(1),
  '2. Coves and points': shore(2),
  '3. Coves, points and a stream': shore(3),
}

Object.assign(globalThis, {
  show(name: string) {
    run.paused = false
    SHOWS[name]()
  },
})
