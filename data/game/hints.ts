export const NEWS = { wait: 1.2, hold: 3, title: 'Stronger Prey', lines: ['You can now unlock stronger prey'] }
export const TIPS = { hold: 15, slide: .35, low: 8, wide: 230, fill: '#1f2e29', list: [{ kind: 'butterfly', say: 'Each Dragonfly tracks its own ability cooldown for all passive abilities' }, { kind: 'cicada', say: 'Stronger prey give you exponentially more LB' }, { kind: 'wasp', n: 3, say: 'Evolve when you feel progress is slowing down.' }] as { kind: string; say: string; n?: number; hold?: number }[] }
export const SPOT = { wait: .5, in: .3, out: .25, slot: 22, ring: 12, dim: .72, say: 'Press' }
export const LIFE = { fly: .6, flash: .25, hold: 5, arc: 30, lines: ['Lifeblood', 'Killing prey gives lifeblood'] }
export const TIRED ={ lines: ['Out of stamina', 'Resting at the closest rest spot'] }
