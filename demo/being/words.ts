export const SAY = {
  side: 'Something is coming',
  edge: "It's coming",
  chip: 'Something approaches',
  title: 'Something is watching you',
  lines: ['It arrives in one minute', 'It will hunt your Dragonflies', 'You have a bad feeling about this...'],
  how: ['Hold 5 or the Retreat icon', 'to call your Dragonflies home'],
  ok: 'Got it',
  hold: 'Hold',
  tip: ['Retreat', 'Hold to call your Dragonflies home'],
  done: ['Retreated', 'The next run starts'],
  come: ['The being arrives'],
}

export const AT = { warn: 540, come: 600, card: 1.5, hold: .8, stay: 6, slide: .35 }

export const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`
export const left = (t: number) => clock(Math.ceil(AT.come - t))
