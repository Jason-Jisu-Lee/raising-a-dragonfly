export const SAY = {
  side: 'Something is coming',
  title: 'Something is watching you',
  lines: ['Something feels your growing presence', 'You have a bad feeling about this...', 'You have anywhere between 30 to 120 seconds to retreat'],
  how: ['Hold 5 or the Retreat icon', 'to retreat to the Lair'],
  ok: 'Got it',
  hold: 'Hold',
  tip: ['Retreat', 'Hold to call your Dragonflies home'],
  done: ['Retreated', 'The next run starts'],
  come: ['The being arrives'],
}

export const AT = { warn: 540, min: 30, max: 120, card: 1.5, hold: .8, stay: 6, slide: .35 }

export const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`
