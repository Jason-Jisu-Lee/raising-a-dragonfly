import { UI } from '../../data/look/palette'
import { dot } from '../../ui/parts/dot'
import { text } from '../../ui/text/text'
import { art, face, from, ink, lv, NAME, PAD, TX, type Layout } from './kit'
import { column } from './stack'

const TALL = 40, W = TX + NAME + PAD

export const two: Layout = {
  name: 'Two lines',
  says: 'big icon, the name on the first line, the price and the level on the second',
  draw: (g, f) => column(g, W, TALL, f, (s, x, y, st) => {
    face(g, x, y, W, TALL, st)
    art(g, s, x + PAD + 13, y + 20)
    text(g, s.name, x + TX, y + 17, ink(s, st))
    from(g, s, x + TX, y + 30, st > 0)
    text(g, lv(s), x + W - PAD, y + 30, UI.dim, 'r')
    if (s.fresh) dot(g, x + W - 5, y + 2)
  }),
}
