export default {
  title: 'Ancient Bloodline',
  bpm: 60,
  own: true,
  fade: 1.1,
  tail: .5,
  top: .124,
  tone: 3200,
  rt: 3.4,
  parts: {
    s: {
      inst: 'strings', gain: .55, pan: .1, rev: .35, late: -.06, opts: { swell: .45 }, human: [.01, .04], mml: `l2
| v7 o2 {da}1
| v7 {da} v9 {e-b-}
| v12 {<b->f} v5 d
| v5 {da} v7 {da}4 v10 {da}4
| v13 {da>d} {<b->fb-}
| v13 {<g>dg} v14 {cg>c}
| v14 {da>d}4 v12 {<b->fb-}4. |`,
    },
    u: {
      inst: 'strings', gain: .4, pan: -.2, rev: .45, late: -.06, opts: { swell: .5 }, human: [.012, .04], mml: `l2
| v5 o3 {da}1
| v6 {da} v8 {e-gb-}
| v11 {d-fb-} r
| r v5 {dfa}4 v9 {dfa}4
| v12 {dfa} {dfb-}
| v12 {dgb-} v13 {eg>c}
| v13 {fa>d}4 v12 {d-fb-}4. |`,
    },
    h: {
      inst: 'horn', gain: .62, pan: -.05, rev: .5, human: [.01, .04], mml: `l4
| v7 o3 r d2 a
| ^2 v8 b-2
| v11 {<b->b-}2 r2
| r1
| v13 {<d>d}4. {<a>a}8 {<b->b-}2
| v13 {<g>g} {<b->b-} v14 {c>c}2
| v15 {d>d}4 v12 {d->d-}4. |`,
    },
    k: {
      inst: 'shaku', gain: .85, pan: .15, rev: .65, del: .12, eq: [['lp', 1800, .7]], human: [.012, .05], mml: `l4
| r1
| r1
| r2 v7 o3 a2
| v6 g f r2
| r1
| r1
| r r. |`,
    },
    p: {
      inst: 'piano', gain: .8, rev: .4, opts: { pedal: .6 }, eq: [['lp', 1400, .7]], human: [.006, .04], mml: `l2
| v7 o1 {d>d}1
| r r4 v12 {e->e-}4
| v12 {b->b-} v7 {d>d}
| r1
| v14 {d>d} v12 {b->b-}
| v13 {g>g} v13 {c>c}
| v15 {d>d}4 v9 {b->b-}4. |`,
    },
    t: {
      inst: 'kit', gain: 1.15, rev: .4, human: [.004, .04], mml: `l8
| v6 T1
| v5 T2 v6 T4 v13 T4
| v13 T4 v7 t t v5 T2
| v5 T16 v4 T16 r4. v4 t16 v5 t16 v6 t16 v7 t16 v8 t16 v9 t16 v10 t16 v11 t16
| v15 T4 v8 t t v12 T8. v8 t16 v9 t t
| v14 T4 v8 t t v13 T v8 t v9 t16 t16 v11 T16 v12 T16
| v15 T4 v8 T4. |`,
    },
  },
}
