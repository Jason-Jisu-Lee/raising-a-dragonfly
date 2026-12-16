import { away } from '../../audio/player/music'
import { present, world } from '../screen/display'
import type { Scene } from './scene'

let scene: Scene, t = 0, last = -1, gone = false

export const current = () => scene

function check() {
  if (gone === (gone = document.hidden || !document.hasFocus())) return
  away(gone)
  if (gone) scene.away?.()
}

function frame(now: number) {
  requestAnimationFrame(frame)
  const dt = last < 0 || gone ? 0 : Math.max(0, Math.min(.05, (now - last) / 1000))
  last = now
  scene.update(dt, t += dt)
  scene.draw(world, t)
  present(scene.over)
}

export function start(s: Scene) {
  scene = s
  s.enter()
  requestAnimationFrame(frame)
  if (import.meta.env.DEV) return
  for (const e of ['blur', 'focus']) addEventListener(e, check)
  document.addEventListener('visibilitychange', check)
}
