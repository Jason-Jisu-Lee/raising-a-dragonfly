export const NEWS = { wait: 1.2, hold: 8, dark: 3, title: 'Stronger Prey', lines: ['You can now unlock stronger prey', 'They are reset each run, but they', 'are free the next time once unlocked'] }
export const GLOW = { look: 0, n: 3, each: .8 }
export const HARM = { kind: 'bumblebee', row: 'Damage', see: .28 }
export const TIPS = { hold: 15, slide: .35, x: 8, y: 108, wide: 230, fill: '#1f2e29', list: [{ kind: 'butterfly', say: 'Each Dragonfly tracks its own ability cooldown for all passive abilities' }, { kind: 'cicada', say: 'Stronger prey give you exponentially more LB' }, { kind: 'wasp', n: 3, say: 'Evolve when you feel progress is slowing down.' }, { kind: 'stronger', at: 14, wait: 12, say: 'Stronger prey give more Lifeblood (LB)' }] as { kind: string; say: string; n?: number; hold?: number; at?: number; wait?: number }[] }
export const SPOT = { wait: .5, in: .3, out: .25, slot: 22, ring: 12, dim: .72, say: 'Press' }
export const TRAIN = { in: .3, out: .25, hold: 7, press: ['Hover your mouse over a {fruit fly} and press'], say: ['Your {b:dragonfly} is not the aviator it used to be', 'Help your {b:dragonfly} to be the {apex predator}!'] }
export const LIFE = { fly: .6, flash: .25, hold: 5, arc: 30, lines: ['{Lifeblood}', 'Killing prey gives {lifeblood}'] }
export const TIRED = { stay: 0, after: 2, lines: ['{y:Yellow bar} is your stamina.', 'When you run out, your {b:dragonfly} will automatically fly to a resting spot'] }
