import { muffle } from '../../../audio/player/music'
import { clamp } from '../../../core/math/clamp'
import { ctx, mk, type Ctx } from '../../../core/screen/canvas'
import { UI } from '../../../data/look/palette'
import { H, W } from '../../../data/look/screen'
import { panel } from '../../parts/panel'
import { text, width } from '../../text/text'
import { trail } from './blend'
import { FH, FW } from './stages'

const SAY = 'You feel a change in the air...', MUTE = .5, LEAVE = .8, TO = [320, 166], Z = 4, AT = .8, END = 7.8, DONE = 10, BOX = 2, TYPE = BOX + .2, RATE = 45
const BW = width(SAY) + 24, BH = 26, BX = W - BW >> 1, BY = 278, OH = FH + 3
const span = (t: number, a: number, b: number) => clamp((t - a) / (b - a))
const clock = () => performance.now() / 1000
let at = -DONE, from = [0, 0], o: Ctx | undefined, box: HTMLCanvasElement | undefined

export const rite = {
  shown: () => clock() - at < DONE,
  start(x: number, y: number) {
    ;[at, from] = [clock(), [x, y]]
    muffle(true, MUTE)
    setTimeout(() => muffle(false, LEAVE), (DONE - LEAVE) * 1000)
  },
  hover: () => false,
  click() {},
  key: () => true,
  draw(g: Ctx) {
    const t = clock() - at, leave = 1 - span(t, DONE - LEAVE, DONE)
    if (t >= DONE) return
    g.globalAlpha = .72 * span(t, 0, .3) * leave
    g.fillStyle = '#000'
    g.fillRect(0, 0, W, H)
    const rise = 1 - (1 - span(t, 0, .7)) ** 3, k = Math.min(Z, 1 + Math.floor(rise * Z))
    const cx = Math.round(from[0] + (TO[0] - from[0]) * rise), cy = Math.round(from[1] + (TO[1] - from[1]) * rise)
    o ??= ctx(mk(FW, OH))
    o.clearRect(0, 0, FW, OH)
    trail(o, Math.max(0, (t - AT) / (END - AT)))
    g.globalAlpha = leave
    g.imageSmoothingEnabled = false
    g.drawImage(o.canvas, cx - (FW * k >> 1), cy - (FH * k >> 1), FW * k, OH * k)
    const pop = span(t, BOX, BOX + .2), n = Math.floor((t - TYPE) * RATE)
    if (pop > 0) {
      const y = BY + Math.round(6 * (1 - pop))
      g.globalAlpha = .94 * pop * leave
      if (!box) panel(ctx(box = mk(BW, BH)), 0, 0, BW, BH, UI.faint, UI.panel)
      g.drawImage(box, BX, y)
      g.globalAlpha = leave
      if (n > 0) text(g, SAY.slice(0, n), BX + 12, y + 16, UI.text)
    }
    g.globalAlpha = 1
  },
}
