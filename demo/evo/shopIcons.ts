import { ctx, mk, type Ctx } from '../../core/screen/canvas'
import { COLORS, JAW, WING } from '../../data/dragonfly/colors'
import { BADGES } from '../../data/look/badges'
import { FOREST, ORB, UI } from '../../data/look/palette'
import { BROWN } from './looks'

const INK: Record<string, string> = { c: '#5f9694', v: WING.vein, w: WING.fill, s: WING.costa, b: COLORS.azure, t: '#4f9bb8', r: ORB['#'], d: ORB.d, p: ORB.o, o: UI.dim, g: JAW, n: BROWN, m: FOREST.t0 }
const made = new Map<string[], HTMLCanvasElement>()
const FLY = ['...........sssss...................', '..........sbbbbbs..................', '..ssss...sbbbbttbs.................', '.sbbbbs.sbbbbttbbbssssssssssss.....', 'sbbbbbbsbbbbttbbbbbbtbbtbbtbbtssss.', 'sbbbbbbbbbbbttbbbbbbtbbtbbtbbtbbbbs', 'sbbbbbbbbbbttbbbbbbbtbbtbbtbbtbbbbs', '.sbbbbssbbbttbbbbsbbtbbtbbtbbtssss.', '.sttts..sbbttbbbs.ssssssssssss.....', '..sss....sbbbbbs...................', '.........tsstst....................', '........t..t..t....................', '.......t..t...t....................']

export const ICONS: string[][][] = [
  [
    BADGES['Thick Skin'].flatMap(r => Array(2).fill(r.replace(/./g, '$&$&'))),
    ['....dddddd......dddddd....', '..ddrrrrrrdd..ddrrrrrrdd..', '.drrrrrrrrrrddrrrrrrrrrrd.', 'drrrrpprrrrrddrrrrrrrrrrrd', 'drrrprrrrrrrrrrrrrrrrrrrrd', 'drrrprrrrrrrrrrrrrrrrrrrrd', 'drrrrrrrrrrrrrrrrrrrrrrrrd', 'drrrrrrrrrrrrrrrrrrrrrrrrd', '.drrrrrrrrrrrrrrrrrrrrrrd.', '.drrrrrrrrrrrrrrrrrrrrrrd.', '..drrrrrrrrrrrrrrrrrrrrd..', '..drrrrrrrrrrrrrrrrrrrrd..', '...drrrrrrrrrrrrrrrrrrd...', '....drrrrrrrrrrrrrrrrd....', '.....drrrrrrrrrrrrrrd.....', '......drrrrrrrrrrrrd......', '.......drrrrrrrrrrd.......', '........drrrrrrrrd........', '.........drrrrrrd.........', '..........drrrrd..........', '...........drrd...........', '............dd............'],
    FLY,
    FLY.map((r, j) => j > 2 && j < 8 ? r.slice(0, 10) + ['bdbdt', 'drdrd', 'drrrd', 'bdrdb', 'btdbb'][j - 3] + r.slice(15) : r),
  ],
  [
    ['.......................ccccccccc.', '................cccccccwwcssscccc', '...........cccccwwcccccccwssscccv', '........cccwwcccccwwvwwwvccccwwv.', '......cccccccvvwwvwwcccccvwwvvv..', '....ccccwwvwwwvcccccwvwwwvwwvv...', '..cccwwvwccccccwwwvwwwvwwvvv.....', 'vvvccccccwwvwwwvwwvwwwvvv........', '...vvvwwvwwvwwwvwwwvvvv..........', '......vvvwwwvvvvvvv..............', '........vvvvv....................'],
  ],
  [
    ['....mmm............mmm....', '...mgggm..........mgggm...', '..mgggggm........mgggggm..', '.mgggggm..........mgggggm.', 'mgggggm............mgggggm', 'mggggm..............mggggm', 'mgggggmm..........mmgggggm', 'mgggggggm........mgggggggm', 'mgggggmm..........mmgggggm', 'mggggm..............mggggm', 'mggggmm............mmggggm', 'mggggggmm........mmggggggm', 'mggggggggm......mggggggggm', '.mgggggmm........mmgggggm.', '.mggggm............mggggm.', '.mgggggmm........mmgggggm.', '..mggggggm......mggggggm..', '..mgggggm........mgggggm..', '...mnnnnnm......mnnnnnm...', '....mnnnnnmm..mmnnnnnm....', '.....mnnnnnnmmnnnnnnm.....', '......mmnnmmnnnnnnmm......', '........mmnnnnnmmm........', '..........mmmmmm..........'],
    ['........mmm......mmm........', '......mmnnnm....mnnnmm......', '....mmnnnnnm....mnnnnnmm....', '...mnnnnnmm......mmnnnnnm...', '..mnnnnmm..........mmnnnnm..', '.mggggm..............mggggm.', '.mgggm................mgggm.', 'mggggmmm............mmmggggm', 'mgggggggmm........mmgggggggm', 'mgggggggggm......mgggggggggm', 'mggggggmmm........mmmggggggm', 'mggggmm..............mmggggm', 'mggggmm..............mmggggm', 'mggggggm............mggggggm', 'mgggggm..............mgggggm', 'mggggm................mggggm', '.mggggm..............mggggm.', '.mgggggm............mgggggm.', '..mgggggm..........mgggggm..', '..mggggggm........mggggggm..', '...mggggggm......mggggggm...', '....mggggggm....mggggggm....', '.....mgggggm....mgggggm.....', '......mmmmm......mmmmm......'],
    ['...mmmm...........', '..mggggmm.........', '.mgggggggmm.......', '..mggggggggm......', '..mgggggggggm.....', '...mggggggggmm....', '...mmmggggggggm...', '.mmgggggggggggm...', 'mggggggggggggggm..', '.mmmgggggggggggm..', '....mmmgggggggggm.', '......mmggggggggm.', '...mmmgggggggggggm', '..mgggggggggggggm.', '...mmgggggggggggm.', '.....mmmgggggggggm', '......mmggggggggm.', '...mmmgggggggggggm', '..mgggggggggggggm.', '...mmmgggggggggggm', '......mgggggggggm.', '.....mmgggggggggm.', '....mnnnnnnnnnnm..', '...mnnnnnnnnnnm...', '.mmnnnnnnnnnmm....', 'mnnnnnnnnmmm......', '.mmmmmmmm.........'],
  ],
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
