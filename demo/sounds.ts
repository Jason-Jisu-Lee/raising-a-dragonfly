const now = import.meta.glob<string>('../assets/audio/effects/*.wav', { eager: true, import: 'default' })
const alt = import.meta.glob<string>('./sounds/*.wav', { eager: true, import: 'default' })

const ROWS: [string, string, string[]][] = [
  ['buy', 'Buying an upgrade', ['Coins dropping on coins', 'Soft puzzle menu confirm', 'Coins into a cash register']],
  ['hover', 'Pointer moves onto a button', ['Soft mechanical menu tick', 'Mouse press', 'Light switch']],
  ['tap', 'Switching a tab or a toggle', ['20 ms button click', 'Button on and off', 'Vintage radio button']],
  ['tired', 'Refusal: cannot afford, not ready', ['One knock on a heavy door', 'Bathroom door pound', 'Low thud']],
  ['cork', 'A panel pops in, the run returns', ['Mouth pop', 'Strong cork pop', 'Bottle pop']],
  ['quest', 'An objective is completed', ['Casual level unlock jingle', 'Puzzle success chime', 'Harp glissando, sped up']],
  ['flight', 'The Dragonflies leave for the Lair', ['Insect taking off', 'Cormorants taking off', 'Soft airy whoosh']],
  ['fall', 'The swarm is lost, a Dragonfly falls', ['Small sad voice sliding down', 'Soft shudder, reversed', 'Game over jingle']],
  ['cry', 'A bird passes over the pond', ['Old synth bird cry', 'Crow call, close', 'Flamingos', 'Eagle calls at a distance']],
  ['mist', 'Nectar Mist cast', ['Wind chime over an aerosol spray', 'Ice spell buff', 'Aerosol spray alone']],
]

const main = document.querySelector('main')!
const add = <K extends keyof HTMLElementTagNameMap>(p: HTMLElement, tag: K, text = '', cls = '') => {
  const e = p.appendChild(document.createElement(tag))
  e.textContent = text
  if (cls) e.className = cls
  return e
}
const button = (p: HTMLElement, n: number, label: string, url: string) => {
  const b = add(p, 'button', '', n === 1 ? 'now' : ''), a = new Audio(url)
  add(b, 'em', String(n))
  b.append(label)
  a.preload = 'auto'
  b.onclick = () => {
    a.currentTime = 0
    a.play()
    b.classList.add('on')
    setTimeout(() => b.classList.remove('on'), 150)
  }
}

for (const [name, where, labels] of ROWS) {
  const row = add(main, 'div', '', 'row'), label = add(row, 'div'), btns = add(row, 'div', '', 'btns')
  add(label, 'b', name)
  add(label, 'span', where)
  button(btns, 1, labels[0] + ' (now)', now[`../assets/audio/effects/${name}.wav`])
  button(btns, 2, labels[1], alt[`./sounds/${name}-2.wav`])
  button(btns, 3, labels[2], alt[`./sounds/${name}-3.wav`])
  button(btns, 4, labels[3] ?? 'Old synth sound', alt[`./sounds/${name}-4.wav`])
}
