const now = import.meta.glob<string>('../assets/audio/effects/*.wav', { eager: true, import: 'default' })
const alt = import.meta.glob<string>('./sounds/*.wav', { eager: true, import: 'default' })

const ROWS: [string, string, string[]][] = [
  ['cork', 'Something pops onto the screen', ['Mouth pop', 'Strong cork pop', 'Bottle pop', 'Old synth sound']],
]
const WHEN = ['Cork plays when:', 'a new objective pops in', 'the HUD and the Lair button pop in as a run starts', 'the hunt comes back after a Lair visit', 'the Lair tabs drop into the shop bar, one pop each']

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
  labels.slice(1).forEach((l, i) => button(btns, i + 2, l, alt[`./sounds/${name}-${i + 2}.wav`]))
}
const list = add(main, 'ul')
WHEN.forEach((w, i) => add(i ? list : main, i ? 'li' : 'p', w))
main.append(list)
