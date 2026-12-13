import { ctx, mk, type Ctx } from '../../core/screen/canvas'
import { WING } from '../../data/dragonfly/colors'
import { BADGES } from '../../data/look/badges'
import { ORB, UI } from '../../data/look/palette'

const INK: Record<string, string> = { c: '#5f9694', v: WING.vein, w: WING.fill, s: WING.costa, r: ORB['#'], p: ORB.o, o: UI.dim, A: '#72bfda', B: '#253e49', C: '#cfe6e4', D: '#62a4bc', E: '#dabc7b', F: '#437080', G: '#1f3640', H: '#a2854b', I: '#735e33', J: '#345662', K: '#c9a45c', L: '#f4e6b8', M: '#cf5b41', N: '#9e3524' }
const made = new Map<string[], HTMLCanvasElement>()

export const ICONS: string[][] = [
  BADGES['Thick Skin'].flatMap(r => Array(2).fill(r.replace(/./g, '$&$&'))),
  ['.......................ccccccccc.', '................cccccccwwcssscccc', '...........cccccwwcccccccwssscccv', '........cccwwcccccwwvwwwvccccwwv.', '......cccccccvvwwvwwcccccvwwvvv..', '....ccccwwvwwwvcccccwvwwwvwwvv...', '..cccwwvwccccccwwwvwwwvwwvvv.....', 'vvvccccccwwvwwwvwwvwwwvvv........', '...vvvwwvwwvwwwvwwwvvvv..........', '......vvvwwwvvvvvvv..............', '........vvvvv....................'],
  ['................................', '........AAAA.........AAA........', '......AAAAAAAA.....AAAAAAA......', '.....AAAAAAAAAABB.AAAAAAAAA.....', '....ACCAAAAAAAABBAACCAAAAAAA....', '....ACCCAAAAAAABBACCCAAAAAAA....', '...AACCAAAAAAAABBAACCAAAAAAAA...', '...AAAAAAAAAAAADAAAAAAAAAAAADD..', '..AAAAAAAAAAAAAAAAAAAAAAAAAAAA..', '..AAAAAAAAAAADAAAAAAAAAAAADAAD..', '..AAAAAAAAAAAAEEEEAAAAAAAAAAAFF.', '..AAAAAAAAAADEEEEEEAAAAAADADDFF.', '..AAAAAAAAAGGHHHHIIGGAAAAAAAFFF.', '..AAAAAAADAGGEEEEEEGGADADADFFJB.', '...AAAAAAAAAEEEEEEEEAAAAAAAFFF..', '...DDDAADADEEEEEEEEEEDADADJFFB..', '...AAAAAAAAHHHHHHIIIIAAAFFFFGB..', '....AAAAAAFFEEEEEEEEAAAFFFFFB...', '.....ADJFFJJEEEEEEEEJFFJJFGG....', '......FFJJFKEEEEEEEEKJJFFGG.....', '.......KKKKKKEEEEEELKKKHH.......', '.......HKKKKHHEEEELLKKKII.......', '........KKKKHH....LLKKII........', '.........KKKHH....LLKII.........', '.........KKKHH....LLKII.........', '..........KKKH....LKII..........', '..........KKKKH..LLKII..........', '...........LLEM..LLMM...........', '............LEM..LMM............', '............EME..MMM............', '............NNN..NNN............', '.............N....N.............'],
]

export function icon(g: Ctx, art: string[], cx: number, cy: number) {
  let c = made.get(art)
  if (!c) {
    made.set(art, c = mk(art[0].length, art.length))
    const to = ctx(c)
    art.forEach((row, j) => [...row].forEach((ch, i) => INK[ch] && (to.fillStyle = INK[ch], to.fillRect(i, j, 1, 1))))
  }
  g.drawImage(c, cx - (c.width >> 1), cy - (c.height >> 1))
}
