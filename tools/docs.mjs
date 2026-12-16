import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'

const FIELDS = ['stage', 'tier', 'many', 'hp', 'power', 'strike', 'sting', 'odds', 'blood', 'unlock', 'count', 'roam', 'back', 'stay', 'zone', 'h', 'speed', 'fast', 'flee', 'wind', 'tire', 'dodge', 'turn', 'jink', 'leg', 'sit', 'rest', 'crawl', 'spot', 'land', 'cover', 'grip', 'shape', 'len', 'wide', 'wing', 'chord', 'beat', 'body', 'band', 'eye', 'tint', 'rim']
const WORDS = ['tier', 'many', 'zone', 'shape', 'body', 'band', 'eye', 'tint', 'rim']
const COLS = { 'Health': 'hp', 'Damage': 'power', 'Attack speed': 'pace', 'LB': 'blood', 'Card': 'unlock', 'On screen': 'count', 'Returns after': 'back', 'Breaks free after': 'grip' }
const PACE = [[/^(\d*\.?\d+)\/s$/, 'strike', m => 1 / +m[1]], [/^once at (\d+) health$/, 'sting', m => +m[1]], [/^(\d+) in (\d+)$/, 'odds', m => +m[1] / +m[2]]]

function enemies(file, root) {
  const traits = JSON.parse(readFileSync(join(root, 'data/enemies/traits.json'), 'utf8')), found = {}, bad = (name, why) => Error(`docs/prey.md, ${name}: ${why}`)
  let stage = 0, head = null
  for (const raw of readFileSync(file, 'utf8').split(/\r?\n/)) {
    const line = raw.trim(), cells = line.split('|').slice(1, -1).map(c => c.trim())
    if (line.startsWith('# ')) [stage, head] = [+(line.match(/^# Stage (\d+)/)?.[1] ?? 0), null]
    if (!stage || line[0] !== '|') head = null
    else if (!head) head = cells
    else if (cells.some(c => /[^-: ]/.test(c))) {
      const [name, ...vals] = cells, id = name.toLowerCase().replace(/[^a-z]/g, '')
      if (!traits[id]) throw bad(name, 'has no drawing or movement yet. Ask Claude to add it')
      if (found[id]) throw bad(name, 'is in the tables twice')
      const e = found[id] = { name, ...Object.fromEntries(FIELDS.map(k => [k, WORDS.includes(k) ? '' : 0])), ...traits[id], stage }
      vals.forEach((v, i) => {
        const col = head[i + 1], key = COLS[col]
        if (!key) throw bad(name, `"${col}" is not a column this file knows. Known columns: Prey, ${Object.keys(COLS).join(', ')}`)
        if (!v) return
        if (key !== 'pace') {
          if (!/^\d*\.?\d+$/.test(v)) throw bad(name, `${col} needs a number, got "${v}"`)
          return void (e[key] = +v)
        }
        for (const part of v.split(',').map(p => p.trim())) {
          const hit = PACE.find(([re]) => re.test(part))
          if (!hit) throw bad(name, `Attack speed needs something like 1/s, once at 40 health or 1 in 2, got "${part}"`)
          e[hit[1]] = hit[2](part.match(hit[0]))
        }
      })
      if (!e.hp || !e.blood) throw bad(name, 'needs Health and LB')
    }
  }
  if (!Object.keys(found).length) throw Error('docs/prey.md: no prey found. The tables sit under headings like "# Stage 1: Pond"')
  return Object.fromEntries(Object.keys(traits).filter(id => found[id]).map(id => [id, found[id]]))
}

function lair(file) {
  const tabs = [], none = /^\(?placeholder\)?$/, bad = (line, why) => Error(`docs/Lair.md: "${line}" ${why}`)
  let side = '', tab = null, tier = 0, rows = 0
  const add = (line, name, text = '', price = '') => {
    if (!tab || !name) throw bad(line, 'must sit under a category and start with the name of the upgrade')
    const more = price.match(/^(\d+) x([\d.]+)$/), cost = more ? [+more[1]] : price && !none.test(price) ? price.split(',').map(n => +n) : []
    if (cost.some(n => !(n > 0))) throw bad(line, 'needs its prices as numbers with commas between them')
    tab.items.push({ name, text, off: none.test(price), tier, cost, grow: more ? +more[2] : 0 })
  }
  for (const raw of readFileSync(file, 'utf8').split(/\r?\n/)) {
    const line = raw.replace(/^[#>-]+ +/, '').trim(), cells = line.split('|').slice(1, -1).map(c => c.trim())
    rows = line[0] === '|' ? rows + 1 : 0
    if (!line || /^\(.*\)$/.test(line)) continue
    if (/^(Lair|Evolution)$/.test(line)) [side, tab] = [line, null]
    else if (line === 'Notes') side = ''
    else if (!side) continue
    else if (rows) rows > 1 && cells.some(c => /[^-: ]/.test(c)) && add(line, ...cells)
    else if (tab && /^Tier \d$/.test(line)) tier = +line.slice(5)
    else tabs.push(tab = { side, name: line, items: [] }), tier = 0
  }
  if (!tabs.length) throw Error('docs/Lair.md: nothing found. The upgrades start under a line reading "Lair" or "Evolution"')
  return tabs
}

function narration(file) {
  const screens = [], bad = (line, why) => Error(`docs/Narration.md: "${line}" ${why}`)
  let last = 0
  for (const raw of readFileSync(file, 'utf8').split(/\r?\n/)) {
    const line = raw.trim(), [at, say] = line.split('|').slice(1, -1).map(c => c.trim()), now = screens.at(-1)
    if (/^## Screen \d/.test(line)) screens.push({ lines: [], end: 0 })
    if (line[0] !== '|' || !now || at === 'Appears at' || !/[^-: ]/.test(at + say)) continue
    if (!say || !/^\d*\.?\d+$/.test(at)) throw bad(line, 'needs a time in seconds, then the line')
    if (+at < last) throw bad(line, 'comes before the row above it. Times must go up')
    if (now.end) throw bad(line, 'sits under "Screen ends"')
    last = +at
    if (say === 'Screen ends') now.end = last
    else now.lines.push([say, last])
  }
  if (!screens.length || screens.some(s => !s.end || !s.lines.length)) throw Error('docs/Narration.md: every screen needs a heading like "## Screen 1", at least one line and a "Screen ends" row')
  return screens
}

const rows = v => Array.isArray(v) ? '[\n' + v.map(x => '  ' + JSON.stringify(x)).join(',\n') + '\n]\n'
  : '{\n' + Object.entries(v).map(([k, x]) => `  ${JSON.stringify(k)}: ${JSON.stringify(x)}`).join(',\n') + '\n}\n'

export function sync(root) {
  for (const [doc, out, read] of [['prey', 'data/enemies/list.json', enemies], ['Lair', 'data/lair/list.json', lair], ['Narration', 'data/game/narration.json', narration]]) {
    const from = join(root, 'docs', doc + '.md'), to = join(root, out)
    if (!existsSync(from)) continue
    const made = rows(read(from, root))
    if (existsSync(to) && readFileSync(to, 'utf8') === made) continue
    mkdirSync(dirname(to), { recursive: true })
    writeFileSync(to, made)
  }
}
