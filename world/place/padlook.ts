export const LILY2 = [
  '...p.p...',
  '.p.www.p.',
  '.pwwwwwp.',
  'pwwwyywwp',
  '.pwwwwwp.',
  '..qwwwq..',
  '....q....',
]

export const PADKEY = { M: '#3d7457', N: '#29523f', O: '#0e2622', B: '#2f7a4e', E: '#1f5a44' }

export function flat(rows: string[], mode: number) {
  const at = (x: number, y: number) => rows[y]?.[x] ?? '.'
  return rows.map((row, y) => [...row].map((c, x) => {
    if (c === '.') return '.'
    const rim = [at(x - 1, y), at(x + 1, y), at(x, y - 1), at(x, y + 1)].includes('.')
    return rim ? mode === 3 ? 'O' : mode === 1 ? 'E' : 'N' : mode === 1 ? 'B' : 'M'
  }).join(''))
}
