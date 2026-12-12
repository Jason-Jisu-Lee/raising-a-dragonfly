import { ctx, mk, type Ctx } from '../../core/screen/canvas'
import { H, W } from '../../data/look/screen'
import type { Place } from './kit'

const SEE = .5, BOX = 48, made = new WeakMap<Place, ReturnType<typeof build>>(), scratch = ctx(mk(BOX, BOX)), patch = scratch.createImageData(BOX, BOX)

function build(p: Place) {
  const px = p.art.getContext('2d')!.getImageData(0, 0, W, H).data, tones = new Set([...p.look.reed, ...p.look.head].map(c => parseInt(c.slice(1), 16)))
  const reed = new Uint8Array(W * H), foot = new Int16Array(W * H), all = ctx(mk(W, H)), img = all.createImageData(W, H)
  for (let i = 0; i < W * H; i++) if (tones.has(px[i * 4] << 16 | px[i * 4 + 1] << 8 | px[i * 4 + 2])) reed[i] = 1, img.data.set(px.subarray(i * 4, i * 4 + 4), i * 4)
  for (let y = H - 1; y >= 0; y--) for (let x = 0; x < W; x++) {
    const i = y * W + x
    if (!reed[i]) continue
    let f = y
    if (y < H - 1) for (let c = Math.max(0, x - 1); c <= Math.min(W - 1, x + 1); c++) f = Math.max(f, foot[i + W - x + c])
    foot[i] = f
  }
  all.putImageData(img, 0, 0)
  return { px, reed, foot, all: all.canvas }
}

export function stems(p: Place) {
  if (!made.has(p)) made.set(p, build(p))
  const s = made.get(p)!
  return {
    under: (g: Ctx) => g.drawImage(s.all, 0, 0),
    over(g: Ctx, cx: number, cy: number, ground: number) {
      const x0 = cx - BOX / 2, y0 = cy - BOX / 2, d = patch.data
      let hit = false
      d.fill(0)
      for (let j = 0; j < BOX; j++) for (let i = 0; i < BOX; i++) {
        const x = x0 + i, y = y0 + j, k = y * W + x, o = (j * BOX + i) * 4
        if (x < 0 || y < 0 || x >= W || y >= H || !s.reed[k] || s.foot[k] <= ground) continue
        d[o] = s.px[k * 4]
        d[o + 1] = s.px[k * 4 + 1]
        d[o + 2] = s.px[k * 4 + 2]
        d[o + 3] = 255 * SEE
        hit = true
      }
      if (!hit) return
      scratch.putImageData(patch, 0, 0)
      g.drawImage(scratch.canvas, x0, y0)
    },
  }
}
