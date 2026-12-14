import { short } from '../../core/math/num'
import { save } from '../../core/save/save'
import type { Ctx } from '../../core/screen/canvas'
import { FIGHT, LIFE } from '../../data/dragonfly/fight'
import { CM, DEG, FLY, STAMINA } from '../../data/dragonfly/flight'
import { UI } from '../../data/look/palette'
import { H, W } from '../../data/look/screen'
import { gem } from '../../ui/parts/icons'
import { text, width } from '../../ui/text/text'
import { place } from '../../world/place/place'
import { GAIN } from './data'
import { lv, rim, sway, zone, type State } from './kit'
import { dragon, WIDE, ZOOM } from './looks'
import { pet } from './pet'

const X = 440, PW = 176, TOP = 22, VH = 176, Z = 3, SY = TOP + VH + 16, BW = 96, BH = 20, BY = H - 44
const made = new Map<string, ReturnType<typeof dragon>>()
const rows = (b: number, w: number, f: number): [string, number, string][] => [
  ['Damage', 1 + f, ''], ['Attack speed', 1 / FIGHT.bite, '/s'], ['Health', 1 + b, ''], ['Speed', FLY.top / CM + GAIN.speed * w, ' cm/s'], ['Turning', DEG + GAIN.turn * w, ' deg/s'],
  ['Stamina', 100 / STAMINA.drain + GAIN.stamina * w, ''], ['Rest', STAMINA.regen, '%/s'], ['Mend', 0, `/${LIFE.mend}s`], ['Armor', 0, ''], ['Dodge', 0, '%'],
]
let roam: ReturnType<typeof pet> | undefined, was = 0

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

function fly(g: Ctx, tr: { body: boolean; wings: number; fangs: boolean }, level: number, t: number) {
  const key = [tr.wings, tr.fangs].join(), z = Z * (tr.body ? ZOOM : 1)
  if (!made.has(key)) made.set(key, dragon(save.color, { wings: tr.wings, fangs: tr.fangs }))
  const { f, cam } = (roam ??= pet(PW / Z, VH / Z))(Math.min(.05, t - was), t, level), ox = X + PW / 2 - cam.x * Z, oy = TOP + VH / 2 - cam.y * Z
  const [spr, sh] = made.get(key)!(f.heading, f.frame), S = Math.round(spr.width * z), x = Math.round(ox + f.x * Z - S / 2), y = Math.round(oy + (f.y - f.h * .7) * Z - S / 2)
  was = t
  g.imageSmoothingEnabled = false
  g.drawImage(place().art, Math.round(ox), Math.round(oy), W * Z, H * Z)
  g.globalAlpha = .35
  g.fillStyle = UI.night
  g.fillRect(X, TOP, PW, VH)
  g.globalAlpha = 1
  g.drawImage(sh, x + Math.round(f.h * .45 * Z), y + Math.round(f.h * .7 * Z), S, S)
  g.drawImage(spr, x, y, S, S)
}

export function side(g: Ctx, s: State, hot: string, t: number) {
  const see = /^r\d$/.test(hot) ? +hot[1] : -1, on = (c: number) => lv(s, 'r' + c) > 0 || see === c
  const own = [0, 1, 2].map(c => lv(s, 'r' + c)), cur = rows(own[0], own[1], own[2]), next = rows(...own.map((n, c) => n + +(see === c)) as [number, number, number])
  g.save()
  g.beginPath()
  g.rect(X, TOP, PW, VH)
  g.clip()
  fly(g, { body: on(0), wings: on(1) ? WIDE : 0, fangs: on(2) }, own[1] + +(see === 1), t)
  g.restore()
  g.fillStyle = UI.line
  for (const [x, y, w, h] of [[X - 1, TOP - 1, PW + 2, 1], [X - 1, TOP + VH, PW + 2, 1], [X - 1, TOP, 1, VH], [X + PW, TOP, 1, VH]]) g.fillRect(x, y, w, h)
  cur.forEach(([label, v, unit], i) => {
    const y = SY + i * 10, to = next[i][1], up = to > v
    text(g, label, X, y, up ? UI.gold : UI.text)
    text(g, up ? `${to}${unit} (${v}+${to - v})` : v + unit, X + PW, y, up ? UI.gold : UI.text, 'r')
  })
  const go = hot === 'go', x = X + PW - BW + sway(s, 'go')
  rim(g, x, BY, BW, BH, go ? UI.gold : UI.line)
  text(g, 'Start', x + BW / 2, BY + 14, go ? UI.gold : UI.text, 'c')
  zone('go', X + PW - BW, BY, BW, BH)
}
