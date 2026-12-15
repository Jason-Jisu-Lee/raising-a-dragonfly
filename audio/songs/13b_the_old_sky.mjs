const koto = { inst: 'koto', pan: .14, rev: .4, del: .1, human: [.012, .1] }, eq = [['pk', 1800, .9, -3], ['pk', 2800, 1, -4], ['lp', 3000, .7]]

export default {
  title: 'The Old Sky',
  bpm: 60,
  own: true,
  fade: 1.5,
  curve: 1.5,
  tail: 1,
  top: .08,
  tone: 4800,
  rt: 3.2,
  parts: {
    o: {
      ...koto, gain: 2.6, eq: [...eq, ['hp', 90, .7]], mml: `q8 l8
| v6 o3 d4 a >d ^2
| v8 o3 e-4 v9 o4 b-16 a16 g16 e-16 v7 d4. <d
| r2. v5 o3 d4
| v6 o3 d a v7 >d e v8 g a v9 b >d
| v8 o3 {d>da}4 v7 o4 a >d a2 |`,
    },
    u: {
      ...koto, inst: 'guitar', opts: { sustain: 5, bright: .35, ring: 3, pos: .28 }, gain: 3, pan: 0, eq: [['lp', 2400, .7], ['hp', 50, .7]], mml: `q8 l1 o2
| v5 d
| v7 e-2 v6 d2
| r2. v5 d4
| v6 d
| v7 {da} |`,
    },
    f: {
      inst: 'shaku', gain: .4, pan: -.05, rev: .55, del: .1, late: .014, eq: [['lp', 3400, .7]], human: [.012, .06], mml: `q8 l8
| v7 r4. o4 a4. b- a
| r4. v9 o5 d4. v7 <b- a
| ^4 v6 g4. v5 e- v4 d4
| r2 v8 o4 a4 v9 b >d
| v10 e2 v7 d4. r |`,
    },
  },
}
