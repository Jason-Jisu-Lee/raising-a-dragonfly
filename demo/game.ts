import '../core/boot/main'
import { run } from '../world/game/run'
import { G } from '../world/game/state'
import { DFART } from './dfart'

G.fade = 0

const A = DFART, opt = (id: number, map: string[], glass: boolean) => () => Object.assign(globalThis, { dfart: { id, map, x: A.x, y: A.y, r: A.r, glass } })

const SHOWS: Record<string, () => void> = {
  'Now': () => Object.assign(globalThis, { dfart: undefined }),
  '1. Shaded body, rounded eyes': opt(1, A.plain, false),
  '2. Shaded body, see-through wings': opt(2, A.plain, true),
  '3. See-through wings, pale body markings': opt(3, A.marked, true),
}

Object.assign(globalThis, {
  show(name: string) {
    run.paused = false
    SHOWS[name]()
  },
})
