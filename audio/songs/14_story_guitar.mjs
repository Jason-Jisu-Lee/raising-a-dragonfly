const guitarEq = [['pk', 110, 1.2, 3], ['pk', 220, 1.5, 2], ['pk', 1800, .9, -4], ['pk', 2800, 1, -3], ['lp', 3300, .7], ['hp', 70, .7]]

export default {
  title: 'Guitar and flute',
  bpm: 60,
  own: true,
  fade: 2,
  curve: 1.5,
  tail: .5,
  top: .124,
  tone: 4800,
  rt: 2.8,
  echo: 1,
  parts: {
    g: {
      inst: 'guitar', opts: { ring: 1.4, bright: .42 }, gain: 2.3, pan: .2, rev: .32, late: .004, eq: guitarEq, human: [.008, .1], mml: `l8
| v6 o2 a o3 e a o4 c e c o3 a e
| v7 o2 f o3 c f a o4 c o3 a f c
| v8 o2 d a o3 d f a2
| v7 o2 e b o3 e a v8 g+ b o4 e o3 b
| v10 o2 f o3 c f a o2 g o3 d g b
| v11 o3 c g o4 c e o2 g o3 d g b
| v9 o2 f o3 c g a4 |`,
    },
    f: {
      inst: 'flute', gain: .5, pan: .05, rev: .5, del: .1, late: .012, eq: [['lp', 3600, .7]], human: [.008, .06], mml: `l4
| r1
| r v8 o4 a o5 c4. o4 b8
| v8 a2 f r
| r2 v7 e g+
| v10 a2 b2
| v11 o5 c4. d8 o4 b2
| v9 a2^8 |`,
    },
    h: {
      inst: 'harp', gain: 1.4, pan: -.2, rev: .45, strum: .035, eq: [['lp', 3600, .7]], human: [.008, .1], mml: `l8
| r1
| r1
| r1
| r2. v4 o3 e16 g+16 b16 o4 e16
| r1
| r1
| v6 o3 {fa>cg}2^8 |`,
    },
    p: {
      inst: 'piano', gain: .65, rev: .4, strum: .01, opts: { pedal: .8 }, eq: [['lp', 2200, .7]], human: [.006, .06], mml: `l1
| v6 o1 {a>a}
| v7 {f>f}
| v8 {d>d}2 r2
| v8 {e>e}
| v12 {f>f}2 {g>g}2
| v12 o2 {c>c}2 o1 {g>g}2
| v10 {f>f}2^8 |`,
    },
    w: {
      inst: 'bass', gain: .45, rev: .04, late: .004, human: [.004, .06], mml: `l1
| r
| r
| r
| r
| v10 o1 f2 g2
| v10 o2 c2 o1 g2
| v9 f2^8 |`,
    },
    k: {
      inst: 'kit', gain: 1.5, rev: .5, human: [.003, .05], mml: `l4
| r1
| r2. v9 K
| r1
| r1
| v13 K r r v8 K
| v12 K r v9 K r
| v8 K r8 r |`,
    },
    t: {
      inst: 'kit', gain: 1.1, rev: .55, pan: -.1, human: [.005, .08], mml: `l8
| r1
| r1
| r1
| r2 v4 t t v6 t v8 u
| r1
| r1
| r2 r8 |`,
    },
  },
}
