import type { Ctx } from '../../core/screen/canvas'
import { UI } from '../../data/look/palette'
import { badge } from '../../ui/parts/badge'
import { disc } from '../../ui/parts/disc'
import { text, width } from '../../ui/text/text'
import { PILLARS } from './shopData'
import { rim, zone } from './shopKit'

export const STYLES = ['Gilded card', 'Emblem', 'Crest', 'Glow card'], SIZES = [[104, 34], [64, 54], [64, 62], [100, 32]]

const icon = (g: Ctx, art: string, x: number, y: number, a: number) => (g.globalAlpha = a, badge(g, art, x, y, 2), g.globalAlpha = 1)

function diamond(g: Ctx, cx: number, cy: number, r: number, col: string) {
  g.fillStyle = col
  for (let j = -r; j <= r; j++) g.fillRect(cx - (r - Math.abs(j)), cy + j, 2 * (r - Math.abs(j)) + 1, 1)
}

export function pillar(g: Ctx, style: number, p: number, x: number, y: number, own: boolean, hot: boolean, t: number) {
  const [w, h] = SIZES[style], { name, art } = PILLARS[p], ink = hot ? UI.gold : own ? UI.rare : UI.faint, word = hot ? UI.gold : own ? UI.rare : UI.dim, a = own || hot ? 1 : .45
  zone(`pillar:${p}`, x, y, w, h)
  if (style === 0) {
    rim(g, x, y, w, h, UI.line)
    g.fillStyle = ink
    for (const [fx, fy, fw, fh] of [[x + 2, y + 2, w - 4, 1], [x + 2, y + h - 3, w - 4, 1], [x + 2, y + 2, 1, h - 4], [x + w - 3, y + 2, 1, h - 4]]) g.fillRect(fx, fy, fw, fh)
    for (const [cx, cy] of [[x + 2, y + 2], [x + w - 3, y + 2], [x + 2, y + h - 3], [x + w - 3, y + h - 3]]) diamond(g, cx, cy, 2, ink)
    icon(g, art, x + 6, y + 4, a)
    text(g, name, x + 38, y + 24, word, undefined, undefined, 2)
  } else if (style === 1) {
    const cx = x + w / 2, cy = y + 20
    disc(g, cx, cy, 19, ink)
    disc(g, cx, cy, 16, own || hot ? ink : UI.line)
    icon(g, art, cx - 13, cy - 13, a)
    text(g, name, cx, y + h - 2, word, 'c', UI.panel)
  } else if (style === 2) {
    const cx = x + w / 2, cy = y + 23
    diamond(g, cx, cy, 23, ink)
    diamond(g, cx, cy, 21, UI.night)
    diamond(g, cx, cy, 18, own || hot ? ink : UI.line)
    diamond(g, cx, cy, 17, UI.panel)
    icon(g, art, cx - 13, cy - 13, a)
    text(g, name, cx, y + h - 2, word, 'c', UI.panel)
  } else {
    if (own || hot) {
      g.globalAlpha = hot ? .7 : .35 + .25 * Math.sin(t * 3)
      g.fillStyle = ink
      g.fillRect(x - 2, y - 2, w + 4, h + 4)
      g.globalAlpha = 1
    }
    rim(g, x, y, w, h, own || hot ? ink : UI.line)
    icon(g, art, x + 3, y + 3, a)
    text(g, name, x + 34 + (w - 34 - width(name)) / 2 - 2, y + 19, word)
  }
}
