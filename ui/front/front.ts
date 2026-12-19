import { silent, toggle } from '../../audio/player/music'
import { ctx, mk, type Ctx } from '../../core/screen/canvas'
import { dissolve, etch } from '../../core/draw/dissolve'
import { save } from '../../core/save/save'
import { DEMO } from '../../data/game/demo'
import { H, W } from '../../data/look/screen'
import { nav } from '../nav/nav'
import { soundBox } from '../nav/sound'
import { menu } from '../parts/menu'
import { now } from '../track/track'
import { hues } from './hues'
import { LOGO, logo } from './logo'

const BW = 96, BH = 78, BOTTOM = H - 16, GROW = 4 / 3, HEAD = 7, TAIL = 22

export function front(start: () => void, options: () => void, busy: () => boolean) {
  const layer = ctx(mk(W, H)), plate = ctx(mk(BW, BH)), sharp = ctx(mk(1, 1)), go = { run: start, get label() { return save.started ? 'Continue' : 'Start' } }
  const buttons = menu([go, { label: 'Settings', run: options }, ...DEMO.web ? [] : [{ label: 'Exit', run: () => close() }]], 0, BH), sound = nav([toggle]), levels = soundBox((x, y) => !sound.at(x, y)), colors = hues()
  let s = GROW
  const right = () => Math.round((W + BW * s) / 2), local = (x: number, y: number): [number, number] => [(x - right()) / s + BW, (y - BOTTOM) / s + BH]
  return {
    perch: () => (LOGO.low + BOTTOM - (BH - buttons.top) * s + HEAD - TAIL) / 2,
    key: buttons.key,
    hover: (x: number, y: number) => [buttons.hover(...local(x, y)), sound.hover(x, y), levels.hover(x, y), colors.hover(x, y)].some(Boolean),
    click: (x: number, y: number) => levels.click(x, y) || sound.click(x, y) || colors.click(x, y) || buttons.click(...local(x, y)),
    draw(g: Ctx, level: number) {
      layer.clearRect(0, 0, W, H)
      layer.drawImage(logo(), LOGO.x, LOGO.y)
      sound.draw(layer, false, silent())
      now(layer, W - 31)
      levels.draw(layer)
      colors.draw(layer)
      dissolve(g, layer.canvas, 0, 0, level)
    },
    over(out: Ctx, k: number, level: number, dark: number) {
      const m = Math.max(1, Math.round(k * GROW)), keep = Math.round(level * 16), c = sharp.canvas
      s = m / k
      const r = right(), left = Math.floor(r - BW * s), top = Math.floor(BOTTOM - BH * s), wide = r - left, tall = BOTTOM - top, cw = wide * k | 0, ch = tall * k | 0
      if (!keep || dark > 15 || busy()) return
      plate.clearRect(0, 0, BW, BH)
      buttons.draw(plate)
      if (c.width !== cw || c.height !== ch) [c.width, c.height] = [cw, ch]
      else sharp.clearRect(0, 0, cw, ch)
      sharp.imageSmoothingEnabled = false
      sharp.drawImage(plate.canvas, c.width - BW * m, c.height - BH * m, BW * m, BH * m)
      etch(sharp, left, top, wide, tall, keep, dark)
      out.drawImage(c, left * k, top * k)
    },
  }
}
