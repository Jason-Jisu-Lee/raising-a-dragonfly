import '../core/boot/main'
import { H, W } from '../data/look/screen'
import { restart, run } from '../world/game/run'
import { G } from '../world/game/state'
import { remake } from '../world/place/place'
import { BANKS, SHADES, TONES } from './banks'

G.fade = 0

function mask(rows: number[][]) {
  const m = new Uint8Array(W * H).fill(1)
  rows.forEach((r, y) => {
    for (let i = 0; i < r.length; i += 2) m.fill(0, y * W + r[i], y * W + r[i + 1])
  })
  return m
}

const bank = (n: number) => () => {
  const pick = BANKS[n - 1]
  Object.assign(globalThis, { pondart: pick && { land: pick.land && mask(pick.land), rows: pick.rows, tones: TONES, shades: SHADES } })
  remake()
  restart(false, true)
}

const SHOWS: Record<string, () => void> = {
  'Now': bank(0),
  '1. Earth bank with grass overhang': bank(1),
  '2. Sand shore': bank(2),
  '3. Earth far bank, sand near shore, steps rounded off': bank(3),
}

Object.assign(globalThis, {
  show(name: string) {
    run.paused = false
    SHOWS[name]()
  },
})
