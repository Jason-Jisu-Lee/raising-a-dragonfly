import { CM } from '../dragonfly/flight'

export const UNKNOWN = {
  off: false, at: 900, gap: [30, 120], kill: 4, blink: .5, stay: 6, slide: .35, card: 1.5, hold: .8, speed: 70 * CM, edge: 40, fall: .9, streak: .35, ripple: .5, chips: 10, flash: .1,
  side: 'Something is watching you...',
  title: 'Something is watching you',
  lines: ['Something feels your growing presence', 'You have a bad feeling about this...', 'You have anywhere between 30 to 120 seconds to retreat'],
  how: ['Hold 5 or the Retreat icon', 'to retreat to the Lair'],
  ok: 'Got it',
  bar: 'You must retreat first!',
  press: 'Hold',
  tip: ['Retreat', 'Hold to call your Dragonflies home'],
}
