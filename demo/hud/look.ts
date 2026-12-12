import { short } from '../../core/math/num'
import { afford, level } from '../../core/save/save'
import { fee } from '../../core/save/wild'
import type { Ctx } from '../../core/screen/canvas'
import type { Wild } from '../../data/game/wild'
import { COUNT, SPECIAL } from '../../data/lair/open'
import { levels } from '../../data/lair/upgrades'
import { UI } from '../../data/look/palette'
import { full, short as wants } from '../../ui/lair/rules'
import { badge } from '../../ui/parts/badge'
import { critter } from '../../ui/parts/critter'
import { bill, can } from './goods'
import type { Item } from './kit'

export type Look = { id: string; art: (g: Ctx, cx: number, cy: number) => void; wide: number; name: string; ink: string; lv: string; price: string; ok: boolean; mark: '' | 'tick' | 'lock'; dot: boolean; edge: string }

export function up(it: Item, hot: boolean): Look {
  const c = bill(it.name), ok = afford(c), done = full(it.name), shut = wants(it.name).length > 0, n = level(it.name), of = levels(it.name)
  return {
    id: 'up:' + it.name, name: it.name, ok, dot: ok && !shut && !n, edge: hot ? UI.gold : UI.line, wide: 13,
    art: (g, cx, cy) => (g.globalAlpha = ok || done ? 1 : .4, badge(g, it.name, cx - 6, cy - 6), g.globalAlpha = 1),
    ink: done ? UI.dim : SPECIAL.includes(it.name) ? UI.rare : hot && !shut ? UI.gold : UI.text,
    lv: n && COUNT.includes(it.name) ? String(n + 1) : n && of > 1 ? isFinite(of) ? `${n}/${of}` : String(n) : '',
    price: done || shut || !c ? '' : short(c), mark: done ? 'tick' : shut ? 'lock' : '',
  }
}

export function prey(w: Wild, i: number, hot: boolean): Look {
  const ok = !i && can(), p = fee(w), img = w.kind && critter(w.kind)
  return {
    id: 'prey:' + i, name: w.kind ? w.name : 'Expansion: ' + w.name, ok, dot: false, lv: '', mark: '', price: p ? short(p) : '', wide: img ? 22 : -5,
    ink: i ? UI.dim : hot ? UI.gold : UI.text, edge: ok ? hot ? UI.text : UI.gold : hot ? UI.border : UI.line,
    art: (g, cx, cy) => img && g.drawImage(img, cx - (img.width >> 1), cy - (img.height >> 1)),
  }
}
