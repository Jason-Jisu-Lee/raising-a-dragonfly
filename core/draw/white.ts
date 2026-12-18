import { ctx, mk } from '../screen/canvas'

const done = new WeakMap<HTMLCanvasElement, Record<string, HTMLCanvasElement>>()

export function white(src: HTMLCanvasElement, col: string) {
  const has = done.get(src) ?? done.set(src, {}).get(src)!
  if (has[col]) return has[col]
  const g = ctx(mk(src.width, src.height))
  g.drawImage(src, 0, 0)
  g.globalCompositeOperation = 'source-in'
  g.fillStyle = col
  g.fillRect(0, 0, src.width, src.height)
  return has[col] = g.canvas
}
