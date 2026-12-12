import bought from '../../assets/audio/effects/buy.wav'
import cork from '../../assets/audio/effects/cork.wav'
import crunch from '../../assets/audio/effects/crunch.wav'
import cry from '../../assets/audio/effects/cry.wav'
import fall from '../../assets/audio/effects/fall.wav'
import flight from '../../assets/audio/effects/flight.wav'
import hover from '../../assets/audio/effects/hover.wav'
import sparkle from '../../assets/audio/effects/mist.wav'
import quest from '../../assets/audio/effects/quest.wav'
import tap from '../../assets/audio/effects/tap.wav'
import tired from '../../assets/audio/effects/tired.wav'
import { save } from '../../core/save/save'

type Name = keyof typeof FILES

const LOUD = .6, VOICES = 3, GAP = 60, FILES = { buy: new Audio(bought), cork: new Audio(cork), crunch: new Audio(crunch), cry: new Audio(cry), fall: new Audio(fall), tired: new Audio(tired), quest: new Audio(quest), flight: new Audio(flight), hover: new Audio(hover), tap: new Audio(tap), mist: new Audio(sparkle) }
const POOLS: Partial<Record<Name, HTMLAudioElement[]>> = Object.fromEntries((['hover', 'tap', 'buy'] as Name[]).map(n => [n, Array.from({ length: VOICES }, () => FILES[n].cloneNode() as HTMLAudioElement)]))
const last: Partial<Record<Name, number>> = {}, turn: Partial<Record<Name, number>> = {}

export function sound(name: Name) {
  if (save.mute || !save.fx) return
  const pool = POOLS[name], now = performance.now()
  if (pool && now - (last[name] ?? -GAP) < GAP) return
  last[name] = now
  const el = pool ? pool[turn[name] = ((turn[name] ?? 0) + 1) % VOICES] : FILES[name]
  el.volume = Math.min(1, (save.fx / 5) ** 2 * LOUD)
  el.currentTime = 0
  el.play().catch(() => {})
}
