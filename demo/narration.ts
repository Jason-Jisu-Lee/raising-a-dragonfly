import long from '../assets/audio/soundtrack/13a_long_before.ogg'
import old from '../assets/audio/soundtrack/13b_the_old_sky.ogg'
import theirs from '../assets/audio/soundtrack/13c_theirs_again.ogg'
import { FADE } from '../audio/player/music'
import { ctx } from '../core/screen/canvas'
import { UI } from '../data/look/palette'
import { H, W } from '../data/look/screen'
import { intro } from '../ui/front/intro'
import { text } from '../ui/text/text'

const LOUD = .6, PIECES = [['Silent'], ['1. Long Before', long], ['2. The Old Sky', old], ['3. Theirs Again', theirs]]
const [name, src] = PIECES[+new URLSearchParams(location.search).get('n')!] ?? PIECES[0], song = src && Object.assign(new Audio(src), { volume: LOUD })
const c = document.querySelector('canvas')!, g = ctx(c)
let ask = 'Click to play', last = 0
const tale = intro(() => ask = 'Click to replay', () => song && setTimeout(() => song.play(), FADE + 50), () => {})
c.width = W
c.height = H
c.onclick = () => tale.on() || tale.begin()

requestAnimationFrame(function loop(now) {
  tale.update(Math.min(.05, (now - last) / 1000))
  last = now
  g.fillStyle = '#000'
  g.fillRect(0, 0, W, H)
  text(g, ask, W / 2, H / 2, UI.text, 'c', undefined, 2)
  text(g, name, W / 2, H / 2 + 22, UI.dim, 'c')
  tale.draw(g)
  requestAnimationFrame(loop)
})
