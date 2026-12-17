import guitar from '../assets/audio/soundtrack/14_story_guitar.ogg'
import piano from '../assets/audio/soundtrack/15_story_piano.ogg'
import { FADE } from '../audio/player/music'
import { ctx } from '../core/screen/canvas'
import SCREENS from '../data/game/narration.json'
import { UI } from '../data/look/palette'
import { H, W } from '../data/look/screen'
import { intro } from '../ui/front/intro'
import { text } from '../ui/text/text'

const LEAD = (FADE + 50) / 1000, LAST = (SCREENS.at(-2)?.end ?? 1) - 1
const c = document.querySelector('canvas')!, g = ctx(c), songs = [guitar, piano].map(s => Object.assign(new Audio(s), { volume: .6 })), tale = intro(() => {}, () => {}, () => {})
let last = 0, wait = 0, name = '', song = songs[0]
c.width = W
c.height = H

function show(pick: string) {
  const from = pick.endsWith('Ending') ? LAST : 0
  name = pick
  clearTimeout(wait)
  songs.forEach(s => s.pause())
  song = songs[+pick.startsWith('2')]
  song.currentTime = Math.max(0, from - LEAD)
  tale.begin()
  tale.update(from)
  wait = setTimeout(() => song.play().catch(() => tale.skip()), Math.max(0, LEAD - from) * 1000)
}
Object.assign(globalThis, { show })
c.onclick = () => tale.on() || show(name)

requestAnimationFrame(function loop(now) {
  tale.update(Math.min(.05, (now - last) / 1000))
  last = now
  g.fillStyle = '#000'
  g.fillRect(0, 0, W, H)
  if (!tale.on()) text(g, 'Click to play', W / 2, H / 2, UI.text, 'c', undefined, 2)
  tale.draw(g)
  requestAnimationFrame(loop)
})
