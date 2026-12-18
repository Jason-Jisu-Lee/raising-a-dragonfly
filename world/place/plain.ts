const MOSS = 'mnopq', BODY = '01234567gh'

export function plain(rows: string[], tones: number) {
  const low = tones > 1 ? '3' : '5'
  const kind = (c: string) => MOSS.includes(c) ? 'p' : BODY.includes(c) ? +c < 4 || c > '9' ? low : tones > 2 && +c > 5 ? '6' : '5' : '.'
  const first = rows.map(row => [...row].map(kind)), last = first.map(row => row.some(c => c !== '.')).lastIndexOf(true), base = first[last].join('')
  const from = base.search(/[^.]/), to = base.search(/[^.]\.*$/)
  for (const [down, cut] of [[1, 2], [2, 5]]) if (to - from > cut * 3 && first[last + down]) for (let x = from + cut; x <= to - cut; x++) first[last + down][x] = low
  return first.map((row, y) => row.map((c, x) => {
    if (c === '.') return c
    const near = [[-1, 0], [1, 0], [0, -1], [0, 1]].map(([dx, dy]) => first[y + dy]?.[x + dx] ?? '.').filter(n => n !== '.')
    return near.length > 1 && near.every(n => n !== c) ? near[0] : c
  }).join(''))
}
