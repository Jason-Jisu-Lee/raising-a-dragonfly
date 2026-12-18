import { clamp } from '../../core/math/clamp'
import { save } from '../../core/save/save'
import type { Ctx } from '../../core/screen/canvas'
import { DF } from '../../data/dragonfly/body'
import { BLEED } from '../../data/dragonfly/fight'
import { FLY } from '../../data/dragonfly/flight'
import { cast, PREY } from '../../data/enemies/enemies'
import { FOREST, ORB, UI } from '../../data/look/palette'
import { drawPrey } from '../../world/creatures/draw'
import type { Prey } from '../../world/creatures/prey'
import { wear } from '../../world/dragonfly/sprite/sheet'
import { where } from '../../world/place/place'
import { bar, LIFE } from '../parts/bar'
import { text } from '../text/text'

const MID = 60, AT = 46, LET = .9, FLEE = 64, LEFT = .6, LOW = Math.round(MID + FLY.height * .7)
export const quarry = () => cast(where.stage).find(k => PREY[k].zone !== 'swarm')!

export function bled(g: Ctx, t: number) {
  const kind = quarry(), k = PREY[kind], n = DF.flapFrames, mouth = DF.mouth * DF.scale + k.len / 2, s = t - LET, held = s < 0
  const out = (u: number) => AT + mouth + FLEE * (1 - Math.exp(-Math.max(0, u) * 1.4)), high = (u: number) => u < 0 ? FLY.height : k.h + (FLY.height - k.h) * Math.exp(-u * 6)
  const ex = Math.round(out(s)), eh = high(s) + (held ? 0 : Math.sin(t * 3) * 2 * (1 - Math.exp(-s * 6))), ey = Math.round(LOW - eh * .7), lost = BLEED.share * clamp(s, 0, BLEED.time)
  const foe = { kind, x: ex, y: LOW, h: eh, ang: 0, hp: k.hp * (LEFT - lost), wings: true, flash: 0, seed: .3 } as Prey
  const [fly, shade] = wear(save.color)(DF.headings / 4, Math.floor(t * FLY.beat * n * (held ? 1.3 : 1)) % n, held ? 1 + +(t * 3 % 1 > .5) : 0), half = fly.width >> 1, fx = Math.round(AT - (held ? 0 : 6 * (1 - Math.exp(-s))))
  drawPrey(g, foe, t, true)
  g.drawImage(shade, Math.round(fx + FLY.height * .45) - half, LOW - half)
  for (let i = 0; i * BLEED.drip < Math.min(s, BLEED.time); i++) {
    const at = i * BLEED.drip, age = s - at, h = high(at) - BLEED.fall * age * age / 2
    if (h <= 0 && age - Math.sqrt(2 * high(at) / BLEED.fall) > BLEED.stain) continue
    g.fillStyle = h > 0 ? ORB['#'] : ORB.d
    g.fillRect(Math.round(out(at)) + i * 7 % 3 - 1, Math.round(LOW - Math.max(0, h) * .7), 1, h > 0 ? 2 : 1)
  }
  drawPrey(g, foe, t)
  g.drawImage(fly, fx - half, MID - half)
  bar(g, fx, MID - 23, held ? .05 * -s / LET : 0, 18, FOREST.pink)
  bar(g, ex, ey - 9, LEFT - lost, LIFE, UI.foe)
  if (s >= 0 && s < BLEED.time && s % 1 < .9) text(g, `-${Math.round(BLEED.share * 100)}%`, ex + 14, Math.round(ey - 14 - s % 1 * 14), UI.foe, 'c', UI.panel)
}
