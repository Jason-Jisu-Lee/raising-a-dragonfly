import type { Ctx } from '../../core/screen/canvas'
import { UI } from '../../data/look/palette'

const GLYPHS: Record<string, string[]> = {
  0: ['111', '101', '101', '101', '111'], 1: ['010', '110', '010', '010', '111'], 2: ['111', '001', '111', '100', '111'], 3: ['111', '001', '111', '001', '111'],
  4: ['101', '101', '111', '001', '001'], 5: ['111', '100', '111', '001', '111'], 6: ['111', '100', '111', '101', '111'], 7: ['111', '001', '001', '010', '010'],
  8: ['111', '101', '111', '101', '111'], 9: ['111', '101', '111', '001', '111'], '+': ['000', '010', '111', '010', '000'], '(': ['01', '10', '10', '10', '01'], ')': ['10', '01', '01', '01', '10'],
  '.': ['0', '0', '0', '0', '1'], x: ['000', '000', '101', '010', '101'],
}

export const tinyWidth = (s: string) => [...s].reduce((w, ch) => w + (GLYPHS[ch]?.[0].length ?? 3) + 1, -1)

export function tiny(g: Ctx, s: string, x: number, top: number, col: string) {
  for (const [ink, edge] of [[UI.panel, true], [col, false]] as const) {
    let at = x
    g.fillStyle = ink
    for (const ch of s) {
      const art = GLYPHS[ch] ?? []
      for (let j = 0; j < art.length; j++) for (let i = 0; i < art[j].length; i++) if (art[j][i] === '1') g.fillRect(at + i - +edge, top + j - +edge, edge ? 3 : 1, edge ? 3 : 1)
      at += (art[0]?.length ?? 3) + 1
    }
  }
}
