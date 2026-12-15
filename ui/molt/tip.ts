import { num } from '../../core/math/num'
import { each } from '../../core/save/molt'
import { morph, save } from '../../core/save/save'
import type { Ctx } from '../../core/screen/canvas'
import { MOLT } from '../../data/game/molt'
import { UI } from '../../data/look/palette'
import { panel } from '../parts/panel'
import { sum, type Part } from '../text/sum'
import { text, width } from '../text/text'

const pct = (v: number) => `${num(+(v * 100).toFixed(1))}%`, EACH = 'Each molt: '

export function tip(g: Ctx, x: number, low: number) {
  const more = each() - MOLT.add, math: Part[] = [['(' + pct(MOLT.add), UI.text], ...more > 0 ? [[`+${pct(more)} Adaptation`, UI.accent] as Part] : [], [')', UI.text]]
  const all = `+${pct(save.bulk)} of base damage and health`, run = morph.n + (morph.n === 1 ? ' molt this run' : ' molts this run'), end = width(EACH + math.map(p => p[0]).join('')), w = Math.max(width(all), end, width(run)) + 10, left = x - w, y = low - 28
  panel(g, left, low - 40, w, 40, UI.faint, UI.panel)
  text(g, all, left + 5, y, UI.text)
  text(g, EACH, left + 5, y + 11, UI.text)
  sum(g, math, left + 5 + end, y + 11)
  text(g, run, left + 5, y + 22, UI.text)
}
