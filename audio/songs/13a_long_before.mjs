const felt = { inst: 'piano', rev: .42, eq: [['pk', 1800, .9, -4], ['lp', 2600, .7]], human: [.012, .1] }

export default {
  title: 'Long Before',
  bpm: 60,
  own: true,
  fade: 1.5,
  curve: 1.5,
  tail: 1,
  top: .08,
  tone: 4800,
  rt: 3,
  parts: {
    r: {
      ...felt, gain: 2.8, pan: .06, opts: { pedal: .6 }, mml: `q8 l4
| v6 r o4 e a >e
| v7 ^ d c <a
| v6 f4. v5 d8 v6 e2
| v7 a >c v8 d v9 g
| v8 e v6 c8 d8 v7 g2 |`,
    },
    l: {
      ...felt, gain: 1.15, pan: -.1, spread: .3, strum: .04, opts: { pedal: 1 }, mml: `q8 l1 o2
| v5 {a>e}
| v6 {f>ca}
| v5 {da}2 {eb}2
| v6 {f>ca}2 v7 {g>db}2
| {c>cg>e}2. v5 {c>c}4 |`,
    },
  },
}
