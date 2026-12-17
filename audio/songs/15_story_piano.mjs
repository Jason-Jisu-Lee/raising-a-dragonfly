const guitarEq = [['pk', 110, 1.2, 3], ['pk', 220, 1.5, 2], ['pk', 1800, .9, -4], ['pk', 2800, 1, -3], ['lp', 3300, .7], ['hp', 70, .7]]

export default {
  title: 'Piano and drums',
  bpm: 60,
  own: true,
  fade: 2,
  curve: 1.5,
  tail: .5,
  top: .124,
  tone: 4400,
  rt: 2.6,
  echo: 1,
  parts: {
    r: {
      inst: 'piano', gain: .6, pan: .1, rev: .38, opts: { pedal: .5 }, eq: [['lp', 2600, .7]], human: [.006, .06], mml: `l8
| v6 o3 d a o4 d f a f d o3 a
| v7 o2 b- o3 f b- o4 d f d o3 b- f
| v8 o2 g o3 d g b- o4 d o3 b- g d
| r4. v6 o2 a o3 e a o4 c+ e
| v10 o2 b- o3 f b- o4 d o3 c g o4 c e
| v10 o3 d a o4 d f a
| v11 o2 b- o3 f b- o4 d
| v9 o2 g o3 d o2 {a>ea}4 |`,
    },
    p: {
      inst: 'piano', gain: .55, rev: .4, strum: .01, opts: { pedal: .8 }, eq: [['lp', 1800, .7]], human: [.006, .06], mml: `l1
| v8 o1 {d>d}
| v8 {b->b-}
| v9 {g>g}
| r4. v9 {a>a}2^8
| v13 {b->b-}2 o2 {c>c}2
| v12 o1 {d>d}2^8
| v13 {b->b-}2
| v11 {g>g}4 {a>a}4 |`,
    },
    m: {
      inst: 'guitar', opts: { ring: 1.2, bright: .45 }, gain: 2.2, pan: -.15, rev: .4, del: .08, late: .004, eq: guitarEq, human: [.008, .08], mml: `l4
| r1
| r v8 o4 d f4. e8
| v8 d2 o3 b-2
| r2 v7 o4 c+ e
| v10 f2 g2
| v10 a2^8
| v11 b-2
| v9 g e |`,
    },
    w: {
      inst: 'bass', gain: .45, rev: .04, late: .004, human: [.004, .06], mml: `l1
| r
| r
| r
| r
| v10 o1 b-2 o2 c2
| v10 d2^8
| v11 o1 b-2
| v9 g4 a4 |`,
    },
    h: {
      inst: 'harp', gain: 1.2, pan: .2, rev: .45, strum: .04, eq: [['lp', 3400, .7]], human: [.008, .1], mml: `l8
| r1
| r1
| r1
| r2. v4 o3 a16 o4 c+16 e16 a16
| r1
| r2 r8
| r2
| r4 v5 o3 {a>ea}4 |`,
    },
    k: {
      inst: 'kit', gain: 1.1, rev: .5, human: [.003, .05], mml: `l4
| r1
| r2. v9 K
| r1
| r1
| v13 K r8 v8 K8 r2
| v10 K r4.
| v13 K r8 v8 K8
| v10 K2 |`,
    },
    t: {
      inst: 'kit', gain: .95, rev: .55, pan: -.1, human: [.005, .08], mml: `l8
| r1
| r1
| r1
| r2 v4 t t v6 t v8 u
| r2 v9 t4 r4
| r8 v7 t t v9 t u
| r2
| r2 |`,
    },
  },
}
