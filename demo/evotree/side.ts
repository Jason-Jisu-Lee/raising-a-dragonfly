import { short } from '../../core/math/num'
import { save } from '../../core/save/save'
import type { Ctx } from '../../core/screen/canvas'
import { DF } from '../../data/dragonfly/body'
import { FLY } from '../../data/dragonfly/flight'
import { UI } from '../../data/look/palette'
import { H, W } from '../../data/look/screen'
import { gem } from '../../ui/parts/icons'
import { text, width } from '../../ui/text/text'
import { place } from '../../world/place/place'
import { lv, rim, sway, zone, type State } from './kit'
import { dragon, WIDE, ZOOM } from './looks'

const X = 440, PW = 176, TOP = 52, VH = 156, Z = 3, MID = 3.65, SY = TOP + VH + 18, BW = 96, BH = 20, BY = H - 44
const made = new Map<string, ReturnType<typeof dragon>>()
const rows = (b: number, w: number, f: number): [string, number, string][] => [['Damage', 1 + f, ''], ['Attack speed', 1, '/s'], ['Health', 1 + b, ''], ['Speed', 20 + 2 * w, ' cm/s'], ['Turning', 90 + 5 * w, ' deg/s'], ['Stamina', 25, ''], ['Rest', 18, '%/s']]

export function back(g: Ctx, s: State) {
  const n = short(s.ep), e = 24 + width('Evolution') * 2 + 16
  g.drawImage(place().art, 0, 0)
  g.globalAlpha = .88
  g.fillStyle = UI.night
  g.fillRect(0, 0, W, H)
  g.globalAlpha = 1
  text(g, 'Evolution', 24, 36, UI.gold, undefined, undefined, 2)
  gem(g, e, 29, UI.gold, 3)
  text(g, n, e + 7, 36, UI.gold, undefined, undefined, 2)
  zone('ep', e - 4, 20, width(n) * 2 + 11, 18)
}

function fly(g: Ctx, tr: { body: boolean; wings: number; fangs: boolean }, t: number) {
  const key = [tr.wings, tr.fangs].join(), n = DF.flapFrames, z = Z * (tr.body ? ZOOM : 1)
  if (!made.has(key)) made.set(key, dragon(save.color, { wings: tr.wings, fangs: tr.fangs }))
  const [spr, sh] = made.get(key)!(0, Math.floor(t * FLY.beat * n) % n), S = Math.round(spr.width * z)
  const x = X + (PW >> 1) - 8 - (S >> 1), y = Math.round(TOP + VH / 2 - 8 - MID * DF.scale * z) - (S >> 1)
  g.imageSmoothingEnabled = false
  g.drawImage(sh, x + Math.round(FLY.height * .45 * z), y + Math.round(FLY.height * .7 * z), S, S)
  g.drawImage(spr, x, y - Math.round(Math.sin(t * 1.7) * 3), S, S)
}

export function side(g: Ctx, s: State, hot: string, t: number) {
  const see = /^(r|tab:)\d$/.test(hot) ? +hot.slice(-1) : -1, on = (c: number) => lv(s, 'r' + c) > 0 || see === c
  const own = [0, 1, 2].map(c => lv(s, 'r' + c)), cur = rows(own[0], own[1], own[2]), next = rows(...own.map((n, c) => n + +(hot === 'r' + c)) as [number, number, number])
  g.save()
  g.beginPath()
  g.rect(X, TOP, PW, VH)
  g.clip()
  g.drawImage(place().art, 232, 96, PW, VH, X, TOP, PW, VH)
  g.globalAlpha = .35
  g.fillStyle = UI.night
  g.fillRect(X, TOP, PW, VH)
  g.globalAlpha = 1
  fly(g, { body: on(0), wings: on(1) ? WIDE : 0, fangs: on(2) }, t)
  g.restore()
  g.fillStyle = UI.line
  for (const [x, y, w, h] of [[X - 1, TOP - 1, PW + 2, 1], [X - 1, TOP + VH, PW + 2, 1], [X - 1, TOP, 1, VH], [X + PW, TOP, 1, VH]]) g.fillRect(x, y, w, h)
  cur.forEach(([label, v, unit], i) => {
    const y = SY + i * 11, to = next[i][1], up = to > v
    text(g, label, X, y, up ? UI.gold : UI.text)
    text(g, up ? `${to}${unit} (${v}+${to - v})` : v + unit, X + PW, y, up ? UI.gold : UI.text, 'r')
  })
  const go = hot === 'go', x = X + PW - BW + sway(s, 'go')
  rim(g, x, BY, BW, BH, go ? UI.gold : UI.line)
  text(g, 'Start', x + BW / 2, BY + 14, go ? UI.gold : UI.text, 'c')
  zone('go', X + PW - BW, BY, BW, BH)
}
