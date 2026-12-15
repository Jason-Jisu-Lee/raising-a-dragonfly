const guitarEq = [['pk', 110, 1.2, 3], ['pk', 220, 1.5, 2], ['pk', 1800, .9, -4], ['pk', 2800, 1, -3], ['lp', 3300, .7], ['hp', 70, .7]]

export default {
  title: 'Theirs Again',
  bpm: 90,
  own: true,
  fade: 1.5,
  curve: 1.5,
  tail: 1,
  top: .124,
  tone: 4800,
  rt: 2.8,
  echo: 1,
  parts: {
    f: {
      inst: 'flute', gain: .5, pan: .05, rev: .5, del: .1, late: .012, eq: [['lp', 3600, .7]], human: [.008, .06], mml: `k3 q8 l8
[| r2.]2
| v8 o4 b2.
| a4. v7 g4.
| f+2.
| r2.
| r4. v8 o4 g v9 b >d
| v12 o5 e2 v11 f+ g
| v11 f+2.
| v9 a2 r4 |`,
    },
    s: {
      inst: 'shaku', gain: .3, pan: -.12, rev: .6, del: .1, late: .02, eq: [['lp', 3000, .7]], human: [.012, .06], mml: `k3 q8 l8
[| r2.]7
| v12 o4 e2 v11 f+ g
| v10 f+2.
| v8 a2 r4 |`,
    },
    g: {
      inst: 'guitar', opts: { ring: 1.4, bright: .42 }, gain: 2.3, pan: .2, rev: .32, late: .004, eq: guitarEq, human: [.008, .1], mml: `k3 q8 l8
| v6 o2 e >b >e f+ e <b
| o2 e >b >e g e <b
| o3 c g b >e <b g
| o2 a >e a >c <a e
| o2 b >f+ b >d <b f+
| o2 b4. >f+4.
| v8 o3 c g >d e d <g
| v10 o2 e b >e b g e
| v8 o3 c g b >f+ <b g
| v7 o2 b >f+ a >e4. |`,
    },
    h: {
      inst: 'harp', gain: 1.4, pan: -.2, rev: .45, strum: .035, eq: [['lp', 3600, .7]], human: [.008, .1], mml: `k3 q8 l8
[| r2.]6
| r4. v4 o4 c16 e16 v5 g16 b16 v7 >d16 f+16
| v9 o4 {eb>eg}4. v6 o5 b g e
| v7 o4 {gb>f+}4. v5 o5 g f+ <b
| v6 o4 {f+a>e}2. |`,
    },
    p: {
      inst: 'piano', gain: .65, pan: 0, rev: .4, strum: .01, opts: { pedal: .8 }, eq: [['lp', 2200, .7]], human: [.006, .06], mml: `k3 q8 l2.
[| r]7
| v13 o1 {eb>e}
| v10 o1 {c>c}
| v8 o1 {b>f+b} |`,
    },
    w: {
      inst: 'bass', gain: .45, rev: .04, late: .004, human: [.004, .06], mml: `k3 q8 l2.
[| r]6
| v6 o2 c
| v10 o1 e
| v8 o2 c
| v7 o1 b |`,
    },
    k: {
      inst: 'kit', gain: 1.5, rev: .5, human: [.003, .05], mml: `l8
[| r2.]7
| v14 K4. r4.
| v10 K4. r4.
| v7 K4. r4. |`,
    },
    t: {
      inst: 'kit', gain: 1.1, rev: .55, pan: -.1, human: [.005, .08], mml: `l8
[| r2.]6
| r4. v3 t16 t16 v5 t16 t16 v7 u16 u16
| r4. r v8 t t
| r4. r v6 t t
| r4. r v4 t t |`,
    },
  },
}
