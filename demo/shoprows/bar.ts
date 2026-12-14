import { TAB, UI } from '../../data/look/palette'
import { dot } from '../../ui/parts/dot'
import { text } from '../../ui/text/text'
import { art, face, from, ink, NAME, PAD, TX, type Layout } from './kit'
import { column } from './stack'

const TALL = 50, W = TX + NAME + PAD, NEXT = '#f2c6d0', cut = (i: number, of: number) => Math.round(i * (NAME + 1) / of)

export const bar: Layout = {
  name: 'Level bar',
  says: 'big icon, then three lines: the name, one bar segment per level, the price',
  draw: (g, f) => column(g, W, TALL, f, (s, x, y, st) => {
    face(g, x, y, W, TALL, st)
    art(g, s, x + PAD + 13, y + 25)
    text(g, s.name, x + TX, y + (s.of ? 17 : 22), ink(s, st))
    for (let i = 0; i < s.of; i++) {
      g.fillStyle = i < s.lv ? s.done ? UI.accent : TAB.Anatomy : i === s.lv && st && s.ok ? NEXT : UI.line
      g.fillRect(x + TX + cut(i, s.of), y + 24, cut(i + 1, s.of) - cut(i, s.of) - 1, 3)
    }
    from(g, s, x + TX, y + (s.of ? 41 : 36), st > 0)
    if (s.fresh) dot(g, x + W - 5, y + 2)
  }),
}
