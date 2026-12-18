import type { Ctx } from '../../core/screen/canvas'
import { UNKNOWN as U } from '../../data/game/unknown'

type Cut = { x: number; y: number; a: number; life: number; img: HTMLCanvasElement }
type Bit = { x: number; y: number; vx: number; vy: number; life: number; max: number }
type Ring = { x: number; y: number; life: number }

const FAR = 60

export function slash() {
  const cuts: Cut[] = [], bits: Bit[] = [], rings: Ring[] = []
  const half = (c: Cut, side: number) => {
    const k = c.life / U.fall, nx = -Math.sin(c.a) * side, ny = Math.cos(c.a) * side
    return [c.x + nx * (2 + k * 10), c.y + ny * (2 + k * 10) + k * k * 26, k, nx, ny]
  }
  return {
    cut(x: number, y: number, a: number, img: HTMLCanvasElement) {
      cuts.push({ x, y, a, life: 0, img })
      for (let i = 0; i < U.chips; i++) {
        const d = a + (i % 2 ? 1 : -1) * (1.2 + Math.random() * .7), s = 30 + Math.random() * 60, o = (Math.random() - .5) * 14
        bits.push({ x: x + Math.cos(a) * o, y: y + Math.sin(a) * o, vx: Math.cos(d) * s, vy: Math.sin(d) * s, life: 0, max: .4 + Math.random() * .3 })
      }
    },
    step(dt: number) {
      for (const b of bits) b.life += dt, b.x += b.vx * dt, b.y += b.vy * dt, b.vx *= .93, b.vy = b.vy * .93 + 50 * dt
      for (const r of rings) r.life += dt
      for (const c of cuts) {
        c.life += dt
        if (c.life >= U.fall) for (const side of [1, -1]) rings.push({ x: half(c, side)[0], y: half(c, side)[1], life: 0 })
      }
      for (let i = bits.length; i--;) if (bits[i].life >= bits[i].max) bits.splice(i, 1)
      for (let i = rings.length; i--;) if (rings[i].life >= U.ripple) rings.splice(i, 1)
      for (let i = cuts.length; i--;) if (cuts[i].life >= U.fall) cuts.splice(i, 1)
    },
    under(g: Ctx) {
      g.strokeStyle = '#bfe3f2'
      g.lineWidth = 1
      for (const r of rings) {
        g.globalAlpha = (1 - r.life / U.ripple) * .7
        g.beginPath()
        g.ellipse(r.x, r.y, 2 + r.life * 18, 1 + r.life * 9, 0, 0, Math.PI * 2)
        g.stroke()
      }
      for (const c of cuts) for (const side of [1, -1]) {
        const [hx, hy, k, nx, ny] = half(c, side), w = c.img.width >> 1, cx = Math.cos(c.a) * FAR, cy = Math.sin(c.a) * FAR
        g.save()
        g.translate(Math.round(hx), Math.round(hy))
        g.rotate(side * k * .7)
        g.scale(1 - k * .3, 1 - k * .3)
        g.beginPath()
        g.moveTo(cx, cy)
        g.lineTo(-cx, -cy)
        g.lineTo(-cx + nx * FAR, -cy + ny * FAR)
        g.lineTo(cx + nx * FAR, cy + ny * FAR)
        g.clip()
        g.globalAlpha = 1 - k ** 3
        g.drawImage(c.img, -w, -w)
        g.restore()
      }
      g.globalAlpha = 1
    },
    over(g: Ctx) {
      for (const c of cuts) {
        if (c.life >= U.streak) continue
        const k = c.life / U.streak, len = 36 * (1 - k * .3)
        g.globalAlpha = 1 - k
        g.beginPath()
        g.moveTo(c.x - Math.cos(c.a) * len, c.y - Math.sin(c.a) * len)
        g.lineTo(c.x + Math.cos(c.a) * len, c.y + Math.sin(c.a) * len)
        for (const [col, wide] of [['#ff3b30', 3], ['#ffffff', 1]] as const) {
          g.strokeStyle = col
          g.lineWidth = wide
          g.stroke()
        }
      }
      g.fillStyle = '#eaf6fa'
      for (const b of bits) {
        g.globalAlpha = 1 - b.life / b.max
        g.fillRect(Math.round(b.x), Math.round(b.y), 1, 1)
      }
      g.globalAlpha = 1
    },
  }
}
