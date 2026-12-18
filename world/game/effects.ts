import type { Ctx } from '../../core/screen/canvas'
import { WING } from '../../data/dragonfly/colors'
import { BLEED } from '../../data/dragonfly/fight'
import { FOREST as C, ORB, UI } from '../../data/look/palette'
import { pair } from '../../ui/text/pair'
import { text } from '../../ui/text/text'

export function effects() {
  const nums: { x: number; y: number; s: string; col: string; tail: string; age: number }[] = [], bits: { x: number; y: number; h: number; vx: number; age: number; n: number }[] = [], drops: { x: number; y: number; h: number; v: number; age: number }[] = []
  return {
    hit: (x: number, y: number, s: string, col = UI.text, tail = '') => nums.push({ x, y, s, col, tail, age: 0 }),
    shed(x: number, y: number, h: number, n: number) {
      for (const s of [-1, 1]) bits.push({ x: x + s * 2, y, h, vx: s * (8 + Math.random() * 10), age: 0, n })
    },
    drip: (x: number, y: number, h: number) => drops.push({ x, y, h, v: 0, age: 0 }),
    step(dt: number) {
      for (const n of nums) n.age += dt
      for (const b of bits) {
        if (b.h <= 0) b.age += dt
        else {
          b.h = Math.max(0, b.h - 22 * dt)
          b.x += b.vx * dt
        }
      }
      for (const d of drops) {
        if (d.h <= 0) d.age += dt
        else d.h = Math.max(0, d.h - (d.v += BLEED.fall * dt) * dt)
      }
      for (let i = nums.length; i--;) if (nums[i].age >= .7) nums.splice(i, 1)
      for (let i = bits.length; i--;) if (bits[i].age >= 4) bits.splice(i, 1)
      for (let i = drops.length; i--;) if (drops[i].age >= BLEED.stain) drops.splice(i, 1)
    },
    litter(g: Ctx) {
      for (const b of bits) {
        g.fillStyle = C.deep
        if (b.h > 0) g.fillRect(Math.round(b.x + b.h * .45), Math.round(b.y), b.n, 1)
        g.fillStyle = WING.fill
        g.fillRect(Math.round(b.x), Math.round(b.y - b.h * .7), b.n, 1)
      }
      for (const d of drops) {
        g.fillStyle = d.h > 0 ? ORB['#'] : ORB.d
        g.fillRect(Math.round(d.x), Math.round(d.y - d.h * .7), 1, d.h > 0 ? 2 : 1)
      }
    },
    numbers(g: Ctx) {
      for (const n of nums) n.tail ? pair(g, n.s, n.tail, Math.round(n.x), Math.round(n.y - n.age * 22)) : text(g, n.s, Math.round(n.x), Math.round(n.y - n.age * 22), n.col, 'c', UI.panel)
    },
  }
}
