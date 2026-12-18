import { ctx, mk } from '../screen/canvas'

const done = new WeakMap<HTMLCanvasElement, HTMLCanvasElement>()

export function white(src: HTMLCanvasElement, col: string) {
  let c = done.get(src)
  if (!c) {
    const g = ctx(mk(src.width, src.height))
    g.drawImage(src, 0, 0)
    g.globalCompositeOperation = 'source-in'
    g.fillStyle = col
    g.fillRect(0, 0, src.width, src.height)
    done.set(src, c = g.canvas)
  }
  return c
}
