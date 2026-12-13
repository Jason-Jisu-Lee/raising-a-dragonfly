import { save } from '../../core/save/save'
import { DF } from '../../data/dragonfly/body'
import { FLY } from '../../data/dragonfly/flight'
import { UI } from '../../data/look/palette'
import { disc } from '../../ui/parts/disc'
import { wear } from '../../world/dragonfly/sprite/sheet'
import { art, burst, CHEV, CX, CY, DEEP, round, step, tip, type Look } from './kit'

const R = 16, K = 1.1

export const rise: Look = {
  name: 'Rising dragonfly',
  says: 'The player\'s own dragonfly lifting off over its shadow',
  at: round(R),
  draw(g, f) {
    const y = CY + +f.down, n = step(f.t, 6), lift = (f.hot ? 3 : 1) + [0, 1, 1, 0][n % 4], [spr, sh] = wear(save.color, K)(0, step(f.t, FLY.beat * DF.flapFrames) % DF.flapFrames)
    disc(g, CX, y, R, f.hot ? UI.gold : UI.rare)
    for (let k = 0; k < 2; k++) {
      const up = (step(f.t, 10) + k * 6) % 12
      g.globalAlpha = 1 - up / 12
      art(g, CHEV, { '#': DEEP }, CX - 5, y + 8 - up)
    }
    g.globalAlpha = 1
    const x = CX - (spr.width >> 1), top = y - (spr.height >> 1) + 1
    g.drawImage(sh, x + 2, top + 3)
    g.drawImage(spr, x, top - lift)
    burst(g, f, R)
    tip(g, f, CY - R - 6)
  },
}
