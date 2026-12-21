export const BASE = { speed: 1, power: 1, turn: 1, health: 1, stamina: 1, armor: 0, bite: 1, reach: 1, rest: 1, mend: 0, haste: 0, dive: 0, ambush: 0, dart: 0, auto: 0, bounty: 0, fuel: 0, autodart: 0, mates: 0, gold: 0, rich: 2,lead: 0, pack: 0, wind: 0, twice: 0, grip: 0, tenth: 0, perch: 0, bleed: 0, molt: 0, again: 0, mist: 0, spray: 0, clip: 0, clean: 0, sixth: 0, greed: 0, quick: 0, ghost: 0, egg: 0, counter: 0, frenzy: 0, rush: 0, dodge: 0, form: 0, ring: 0, scavenge: 0, overkill: 0, trophy: 0, calm: 0, wanted: 0, adapt: 0, clamp: 0, eyes: 0, standby: 0, autoclamp: 0 }
export const STAT = { ...BASE }

export type Stat = keyof typeof BASE

export const SHARE: Stat[] = ['power', 'health', 'speed', 'stamina', 'rest']
export const QUIET: Stat[] = ['armor', 'dodge']
export const CAP: Partial<Record<Stat, number>> = { speed: 25, turn: 4 }
