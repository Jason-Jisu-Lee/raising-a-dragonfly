import { UI } from '../../data/look/palette'
import { disc } from '../../ui/parts/disc'
import { art, burst, CX, CY, DEEP, LIT, round, step, tip, type Look } from './kit'

const R = 14, ORBIT = 18, N = 24
const BASE = ['.oollllo.', 'oollwlloo', 'oolwwwloo', '.olwwwlo.', '..ooooo..']
const FLAME = [['....o....', '...oo....', '...ooo.o.', '..oooo.o.', '..ooloooo', '.oooollo.', ...BASE], ['.....o...', '....oo...', '.o.ooo...', '.o.oooo..', 'oooolooo.', '.oolloooo', ...BASE]]

export const ember: Look = {
  name: 'Ember orbit',
  says: 'A flame from the ashes with embers circling it',
  at: round(ORBIT - 2),
  draw(g, f) {
    const y = CY + +f.down, n = step(f.t, f.hot ? 24 : 12), hot = f.hot ? UI.gold : UI.rare
    disc(g, CX, y, R, hot)
    art(g, FLAME[step(f.t, 4) % 2], { o: hot, l: LIT, w: '#fff' }, CX - 9, y - 12, 2)
    for (let k = 0; k < 3; k++) for (let tail = 2; tail >= 0; tail--) {
      const a = (n - tail + k * N / 3) / N * Math.PI * 2, x = CX + Math.round(Math.sin(a) * ORBIT), z = y - Math.round(Math.cos(a) * ORBIT)
      g.fillStyle = tail ? tail > 1 ? DEEP : UI.rare : f.hot ? '#fff' : LIT
      g.fillRect(x - +!tail, z - +!tail, tail ? 1 : 2, tail ? 1 : 2)
    }
    burst(g, f, ORBIT)
    tip(g, f, CY - ORBIT - 4)
  },
}
