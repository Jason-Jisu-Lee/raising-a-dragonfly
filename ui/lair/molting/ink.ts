import { clamp } from '../../../core/math/clamp'
import { rgb } from '../../../core/screen/canvas'

type Ink = Record<string, number[]>

const hex = (o: Record<string, string>): Ink => Object.fromEntries(Object.entries(o).map(([k, h]) => [k, rgb(h)]))
export const BASE = hex({ e: '#2e4c57', f: '#cfe6e4', h: '#5690a5', L: '#a5e1f6', t: '#61a1b8', D: '#385d6a', a: '#7fd4f2', b: '#355966', p: '#243b44', v: '#8fc4c2', c: '#344244', s: '#181e1e' })
export const TAN = hex({ e: '#8f6c3e', f: '#e3cc9a', h: '#c8a66a', L: '#dcc08a', t: '#c8a66a', D: '#a3824c', a: '#c8a66a', b: '#8f6c3e', p: '#8f6c3e', v: '#a3824c', c: '#8f6c3e', s: '#5c4426' })

const tone = (s: number, w: number): Ink => Object.fromEntries(Object.entries(BASE).map(([k, c]) => {
  const l = .299 * c[0] + .587 * c[1] + .114 * c[2]
  return [k, c.map(v => (m => clamp(w < 0 ? m * (1 + w) : m + (255 - m) * w, 0, 255))(l + (v - l) * s))]
}))
export const DULL = tone(.4, -.22), BRIGHT = tone(1.1, .12), PALE = tone(.5, .5)

export const mix = (a: Ink, b: Ink, t: number): Record<string, string> => Object.fromEntries(Object.keys(a).map(k => [k, `rgb(${a[k].map((v, i) => Math.round(v + (b[k][i] - v) * t))})`]))
