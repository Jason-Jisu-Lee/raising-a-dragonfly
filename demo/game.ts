import '../core/boot/main'
import { H, W } from '../data/look/screen'
import { restart, run } from '../world/game/run'
import { G } from '../world/game/state'
import { remake } from '../world/place/place'
import { PONDS } from './ponds'

G.fade = 0

function mask(rows: number[][]) {
  const m = new Uint8Array(W * H).fill(1)
  rows.forEach((r, y) => {
    for (let i = 0; i < r.length; i += 2) m.fill(0, y * W + r[i], y * W + r[i + 1])
  })
  return m
}

const pond = (n: number) => () => {
  const pick = PONDS[n - 1]
  Object.assign(globalThis, { pondart: pick && { land: pick.land && mask(pick.land), rows: pick.rows, drift: pick.drift } })
  remake()
  restart(false, true)
}

const SHOWS: Record<string, () => void> = {
  'Now': pond(0),
  '1. Corners eased a little': pond(1),
  '2. Corners eased more': pond(2),
  '3. Corners eased more, straight runs made uneven': pond(3),
  '1. Six depth tones': pond(4),
  '2. Six depth tones, edges broken into dashes': pond(5),
  '3. Broken edges and drifting light streaks': pond(6),
}

Object.assign(globalThis, {
  show(name: string) {
    run.paused = false
    SHOWS[name]()
  },
})
