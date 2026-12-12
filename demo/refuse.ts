import { shake } from '../core/math/shake'
import { save } from '../core/save/save'
import { ctx, mk, type Ctx } from '../core/screen/canvas'
import { UI } from '../data/look/palette'
import { badge } from '../ui/parts/badge'
import { sweep } from '../ui/parts/disc'
import { box, panel } from '../ui/parts/panel'
import { text } from '../ui/text/text'
import { tiny } from '../ui/text/tiny'
import { place } from '../world/place/place'

const files = import.meta.glob<string>('./sounds/refuse-*.wav', { eager: true, import: 'default' })
const OPTS = ['Shake only, no sound', 'Shake + old synth knock', 'Shake + heavy door knock', 'Shake + soft denied blip', 'Shake + quiet dry click']
const CW = 120, CH = 46, K = 3, UP = 18, SLOT = 64, TOP = 8, LEN = .24, COOL = 3
const now = () => performance.now() / 1000

const rows = OPTS.map((name, i) => {
  const sec = document.querySelector('main')!.appendChild(document.createElement('section')), g = ctx(mk(CW, CH)), url = files[`./sounds/refuse-${i + 1}.wav`]
  sec.innerHTML = `<h2><b>${i + 1}</b>${name}</h2>`
  sec.appendChild(g.canvas)
  Object.assign(g.canvas.style, { width: CW * K + 'px', height: CH * K + 'px' })
  const row = { g, up: -9, slot: -9 }
  g.canvas.onclick = e => {
    const r = g.canvas.getBoundingClientRect(), x = (e.clientX - r.left) / K, y = (e.clientY - r.top) / K
    const hit = x >= UP && x < UP + 17 && y >= TOP && y < TOP + 17 ? 'up' : x >= SLOT && x < SLOT + 30 && y >= TOP && y < TOP + 30 ? 'slot' : ''
    if (!hit) return
    row[hit] = now()
    if (!url) return
    const a = new Audio(url)
    a.volume = Math.min(1, ((save.fx || 5) / 5) ** 2 * .6)
    a.play()
  }
  return row
})

function draw(g: Ctx, up: number, slot: number, t: number) {
  const part = 1 - (t % COOL) / COOL * .85, ux = UP + shake(t - up, LEN), sx = SLOT + shake(t - slot, LEN)
  g.drawImage(place().art, 200, 300, CW, CH, 0, 0, CW, CH)
  panel(g, 4, 2, CW - 8, CH + 4, UI.border, UI.night)
  box(g, ux, TOP, 17, 17, UI.line, UI.panel)
  g.globalAlpha = .4
  badge(g, 'Fast Recovery', ux + 2, TOP + 2)
  g.globalAlpha = 1
  text(g, '500', ux + 9, TOP + 29, UI.dim, 'c')
  box(g, sx, TOP, 30, 30, UI.border, UI.panel)
  g.globalAlpha = .45
  badge(g, 'Clamp', sx + 2, TOP + 2, 2)
  g.globalAlpha = 1
  sweep(g, sx + 15, TOP + 15, 14, 1, UI.text, 1 - part, false)
  g.fillStyle = UI.night
  g.fillRect(sx + 1, TOP + 1, 6, 8)
  tiny(g, '1', sx + 2, TOP + 2, UI.dim)
}

requestAnimationFrame(function loop() {
  const t = now()
  for (const r of rows) draw(r.g, r.up, r.slot, t)
  requestAnimationFrame(loop)
})
