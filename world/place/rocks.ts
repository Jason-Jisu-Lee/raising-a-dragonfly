const STONE = [[
  '........bbbbbbbbb.........',
  '.....bbbccccccccbbb.......',
  '...bbccccddddcccccbbb.....',
  '..bccccdddddccccccccbb....',
  '.bcccccddccccccccccccbb...',
  '.bccccccccccccccccccbbba..',
  'bccccccccccccccccccbbbbba.',
  'bcccccccccccccccccbbbbbba.',
  'bbccccccccccccccbbbbbbbbaa',
  'bbbccccccccccbbbbbbbbbbbaa',
  '.bbbbbcccbbbbbbbbbbbbbbaaa',
  '.abbbbbbbbbbbbbbbbbbbbaaa.',
  '..aabbbbbbbbbbbbbbbbaaaa..',
  '...aaaabbbbbbbbbbaaaaa....',
  '.....aaaaaaaaaaaaaaa......',
], [
  '....bbbbbb.....',
  '..bbccddccbb...',
  '.bcccddccccbb..',
  'bccccccccccbbb.',
  'bcccccccccbbbba',
  'bbccccccbbbbbba',
  '.bbbbbbbbbbbbaa',
  '.abbbbbbbbbaaa.',
  '..aaaaaaaaaa...',
], [
  '.bccb..',
  'bcdccb.',
  'bcccbba',
  '.bbbbaa',
  '..aaa..',
]]

export const FLAT = STONE.map(rows => {
  const top = rows.findIndex(r => /[b-d]/.test(r)), h = rows.length - top
  return rows.map((r, j) => r.replace(/[a-d]/g, c => c === 'a' ? '.' : c === 'd' ? c : j - top >= h * .55 ? 'b' : 'c'))
})
