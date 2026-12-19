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
import { logo, spot } from './logo'
import { arrow } from './menus/arrow'
import { big } from './menus/big'
import { row } from './menus/row'
import { slab } from './menus/slab'

const BW = 96, BH = 78, PW = 200, PH = 96, RIGHT = W - 22, BOTTOM = H - 16, GROW = 4 / 3

export function front(start: () => void, options: () => void, busy: () => boolean) {
  const layer = ctx(mk(W, H)), plate = ctx(mk(PW, PH)), sharp = ctx(mk(1, 1)), go = { run: start, get label() { return save.started ? 'Continue' : 'Start' } }
  const items = [go, { label: 'Settings', run: options }, ...DEMO.web ? [] : [{ label: 'Exit', run: () => close() }]], sound = nav([toggle]), levels = soundBox((x, y) => !sound.at(x, y)), colors = hues()
  const kinds = [{ w: BW, h: BH, ...menu(items, 0, BH) }, arrow(items), big(items), slab(items), row(items)], buttons = () => kinds[(globalThis as { menumode?: number }).menumode ?? 0] ?? kinds[0]
  let s = GROW
  const local = (x: number, y: number): [number, number] => [(x - RIGHT) / s + buttons().w, (y - BOTTOM) / s + buttons().h]
  return {
    key: (k: string) => buttons().key(k),
    hover: (x: number, y: number) => [buttons().hover(...local(x, y)), sound.hover(x, y), levels.hover(x, y), colors.hover(x, y)].some(Boolean),
    click: (x: number, y: number) => levels.click(x, y) || sound.click(x, y) || colors.click(x, y) || buttons().click(...local(x, y)),
    draw(g: Ctx, level: number) {
      layer.clearRect(0, 0, W, H)
      layer.drawImage(logo(), ...spot())
      sound.draw(layer, false, silent())
      now(layer, W - 31)
      levels.draw(layer)
      colors.draw(layer)
      dissolve(g, layer.canvas, 0, 0, level)
    },
    over(out: Ctx, k: number, level: number, dark: number) {
      const m = Math.max(1, Math.round(k * GROW)), keep = Math.round(level * 16), c = sharp.canvas, b = buttons(), { w, h } = b
      s = m / k
      const left = Math.floor(RIGHT - w * s), top = Math.floor(BOTTOM - h * s), wide = RIGHT - left, tall = BOTTOM - top, cw = wide * k | 0, ch = tall * k | 0
      if (!keep || dark > 15 || busy()) return
      plate.clearRect(0, 0, PW, PH)
      b.draw(plate)
      if (c.width !== cw || c.height !== ch) [c.width, c.height] = [cw, ch]
      else sharp.clearRect(0, 0, cw, ch)
      sharp.imageSmoothingEnabled = false
      sharp.drawImage(plate.canvas, 0, 0, w, h, c.width - w * m, c.height - h * m, w * m, h * m)
      etch(sharp, left, top, wide, tall, keep, dark)
      out.drawImage(c, left * k, top * k)
    },
  }
}
