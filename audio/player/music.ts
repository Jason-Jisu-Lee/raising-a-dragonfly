import { save, store } from '../../core/save/save'
import { hear } from './hear'
import { FRONT, GAME, STORY } from './tracks'

export const GAP = 2600, FADE = 1500
const bins = new Uint8Array(512), LOUD = .6, OPEN = 20000, SHUT = 450, DIP = .55
let ac: AudioContext | undefined, el: HTMLAudioElement, out: GainNode, low: BiquadFilterNode, dip: GainNode, scope: AnalyserNode, list = FRONT, at = 0, bag: number[] = []

const level = () => save.mute ? 0 : (save.vol / 5) ** 2 * LOUD
const go = () => void (save.vol && !quiet && !turn && !gone && list.length && el.play().catch(() => {}))
let quiet = false, turn = 0, nap = 0, gone = false

function shuffle(n: number[]) {
  for (let i = n.length; i-- > 1;) {
    const j = Math.random() * (i + 1) | 0
    ;[n[i], n[j]] = [n[j], n[i]]
  }
  return n
}

function begin(next: typeof list) {
  list = next
  bag = shuffle(list.map((_, i) => i))
  at = bag.shift()!
}

function after() {
  if (!bag.length) bag = shuffle(list.map((_, i) => i))
  if (bag[0] === at && bag.length > 1) bag.push(bag.shift()!)
  return bag.shift()!
}

function play(i: number) {
  if (!list.length) return el.pause()
  at = i % list.length
  bag = bag.filter(n => n !== at)
  el.src = list[at][1]
  go()
}

function fade(to: number, rest = false, ms = FADE) {
  const g = out.gain, t = ac!.currentTime
  g.cancelScheduledValues(t)
  g.setValueAtTime(g.value, t)
  if (to) g.setTargetAtTime(to, t, .1)
  else g.linearRampToValueAtTime(0, t + ms / 1000)
  clearTimeout(nap)
  if (rest) nap = setTimeout(() => el.pause(), ms + 50)
}

export function wake() {
  if (ac) return void (ac.resume(), go())
  ac = new AudioContext()
  el = new Audio()
  out = ac.createGain()
  scope = Object.assign(ac.createAnalyser(), { fftSize: 1024, smoothingTimeConstant: .5, maxDecibels: -10 })
  low = Object.assign(ac.createBiquadFilter(), { type: 'lowpass' })
  low.frequency.value = OPEN
  dip = ac.createGain()
  out.gain.value = level()
  ac.createMediaElementSource(el).connect(scope).connect(low).connect(dip).connect(out).connect(ac.destination)
  el.onended = () => list === STORY || play(after())
  play(at)
}

export function mood(game?: boolean) {
  const next = game ? GAME : game == null ? STORY : FRONT
  if (next === list) return
  begin(next)
  if (!ac) return
  fade(0, true)
  clearTimeout(turn)
  turn = setTimeout(() => {
    turn = 0
    if (quiet) return
    play(at)
    fade(level())
  }, game ? FADE + GAP : FADE + 50)
}

export function reshuffle() {
  bag = shuffle(list.map((_, i) => i))
  const i = after()
  ac ? play(i) : (at = i)
}

export function away(on: boolean) {
  gone = on
  if (ac) void (on ? el.pause() : go())
}

export function hush(on: boolean, ms = FADE) {
  quiet = on
  if (!ac) return
  fade(on ? 0 : level(), on, ms)
  if (!on) go()
}

export function mix(kind: 'vol' | 'fx', v: number) {
  Object.assign(save, { [kind]: Math.max(0, Math.min(10, v)), mute: false })
  apply()
}

function apply() {
  store()
  if (!ac || quiet || turn && !level()) return
  const g = out.gain, t = ac.currentTime, was = turn
  ac.resume()
  clearTimeout(nap)
  clearTimeout(turn)
  turn = 0
  g.cancelScheduledValues(t)
  g.setValueAtTime(g.value, t)
  g.setTargetAtTime(level(), t, .05)
  if (was) play(at)
  else if (save.vol) go()
  else el.pause()
}

export function muffle(on: boolean, s: number) {
  if (!ac) return
  const t = ac.currentTime
  for (const [p, v] of [[low.frequency, on ? SHUT : OPEN], [dip.gain, on ? DIP : 1]] as const) {
    p.cancelScheduledValues(t)
    p.setValueAtTime(p.value, t)
    p.exponentialRampToValueAtTime(v, t + s)
  }
}

export function listen(dt: number) {
  if (ac && !el.paused) scope.getByteFrequencyData(bins)
  else bins.fill(0)
  hear(bins, dt)
}

export function toggle() {
  save.mute = !save.mute
  apply()
}
export const silent = () => save.mute || !(save.vol || save.fx)
export const tracks = () => GAME.map(t => t[0])
export const pick = (i: number) => void (list === GAME && play(i))
export const playing = () => ac && save.vol && list[at]?.[0] || ''
