import { hash, vnoise } from '../../core/math/noise'

export type Field = { ramp: string[]; tone(x: number, y: number): number; marks: number }

const GREENS = ['#29613d', '#2f6b41', '#357544', '#3c7f49', '#438750', '#4f9653', '#5a9f57']

export function meadow(seed: number, tones: number, marks: number): Field {
  const ramp = tones > 3 ? GREENS : GREENS.slice(1)
  const tone = (x: number, y: number) => {
    const v = vnoise(x / 70, y / 38, seed) * .6 + vnoise(x / 26, y / 15, seed + 1) * .3 + vnoise(x / 9, y / 6, seed + 2) * .1
    const run = Math.floor((x + hash(y, 0, seed) * 40) / (3 + hash(y, 1, seed) * 4)), dash = (hash(run, y, seed + 3) - .5) * .14
    return Math.max(0, Math.min(tones - 1, Math.floor(((v - .22) / .56 + dash) * tones)))
  }
  return { ramp, tone, marks }
}
