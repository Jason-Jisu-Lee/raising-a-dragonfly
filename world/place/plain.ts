const MOSS = 'mnopq', STONE = '01234567', GRASS = 'gh', WET = 'ABCDEFGH', FOAM = 'rs'

export function plain(rows: string[]) {
  const kind = (c: string) => MOSS.includes(c) ? 'p' : GRASS.includes(c) ? '3' : STONE.includes(c) ? +c < 4 ? '3' : +c > 5 ? '6' : '5' : '.'
  const first = rows.map(row => [...row].map(kind))
  const body = first.map((row, y) => row.map((c, x) => {
    if (c === '.') return c
    const near = [[-1, 0], [1, 0], [0, -1], [0, 1]].map(([dx, dy]) => first[y + dy]?.[x + dx] ?? '.').filter(n => n !== '.')
    return near.length > 1 && near.every(n => n !== c) ? near[0] : c
  }).join(''))
  const over = rows.map((row, y) => [...row].map((c, x) => {
    if (WET.includes(c)) return 'B'
    if (FOAM.includes(c)) return c
    return GRASS.includes(c) || body[y][x] === '.' && GRASS.includes(rows[y - 1]?.[x] ?? '.') ? 'g' : '.'
  }).join(''))
  return [body, over]
}
