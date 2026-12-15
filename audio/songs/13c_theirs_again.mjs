const guitarEq = [['pk', 110, 1.2, 3], ['pk', 220, 1.5, 2], ['pk', 1800, .9, -4], ['pk', 2800, 1, -3], ['lp', 3300, .7], ['hp', 70, .7]]

export default {
  title: 'Theirs Again',
  bpm: 90,
  own: true,
  fade: 1.5,
  curve: 1.5,
  tail: 1,
  top: .08,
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
| v10 o5 e4. v11 f+4.
| v12 g4. v10 d e4
| v8 d2 ^ r |`,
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
| v9 o3 d a >d f+ a d
| o2 g >d g b >d <b
| v7 o2 g >d a b4. |`,
    },
    h: {
      inst: 'harp', gain: 1.4, pan: -.2, rev: .45, strum: .035, eq: [['lp', 3600, .7]], human: [.008, .1], mml: `k3 q8 l8
[| r2.]7
| r4. v5 o4 d16 f+16 v6 a16 >d16 v7 f+16 a16
| v8 o4 {gb>dg}4. v6 >d g b
| v5 >d2. |`,
    },
    w: {
      inst: 'bass', gain: .45, rev: .04, late: .004, human: [.004, .06], mml: `k3 q8 l8
[| r2.]6
| v6 o2 c2.
| v7 d2.
| v8 o1 g2.
| v6 g2. |`,
    },
  },
}
