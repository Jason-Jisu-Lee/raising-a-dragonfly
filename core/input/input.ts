import { wake } from '../../audio/player/music'
import { canvas, toWorld } from '../screen/display'
import { current } from '../loop/loop'

export function listen() {
  let at: [number, number] | undefined
  const point = () => {
    if (at) current().hover(...at)
  }
  canvas.addEventListener('pointermove', e => {
    at = toWorld(e)
    point()
  })
  canvas.addEventListener('pointerleave', () => {
    at = undefined
    current().leave?.()
  })
  canvas.addEventListener('pointerdown', e => {
    wake()
    current().click(...toWorld(e), e.button)
  })
  canvas.addEventListener('contextmenu', e => e.preventDefault())
  canvas.addEventListener('wheel', e => {
    if (!current().roll(Math.sign(e.deltaY))) return
    e.preventDefault()
    point()
  }, { passive: false })
  addEventListener('pointerup', () => current().lift())
  addEventListener('keydown', e => {
    wake()
    if (e.repeat && e.key.length === 1) return void e.preventDefault()
    if (!current().key(e.key.length > 1 ? e.key : e.key.toLowerCase())) return
    at = undefined
    e.preventDefault()
  })
  addEventListener('keyup', e => current().unkey(e.key))
  addEventListener('blur', () => current().unkey())
  setInterval(point, 100)
}
