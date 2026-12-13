import { ctx, mk, type Ctx } from '../../core/screen/canvas'
import { COLORS, WING } from '../../data/dragonfly/colors'
import { ORB, UI } from '../../data/look/palette'

const INK: Record<string, string> = { c: '#5f9694', v: WING.vein, w: WING.fill, s: WING.costa, b: COLORS.azure, t: '#4f9bb8', r: ORB['#'], d: ORB.d, p: ORB.o, '#': UI.text, i: UI.border, o: UI.dim }
const made = new Map<string[], HTMLCanvasElement>()

export const ICONS: string[][][] = [
  [
    ['...iiiiii......iiiiio...', '.iippppppii..iirrrrrroo.', 'ipppppppppi..irrrrrrrrro', 'ippppppprrriirrrrrrrrrro', 'ippppp#prrrrrrrrrrrrrrro', 'ippppp#rrrrrrrrrrrrrrrro', 'ipppprrrrrrrrrrrrrrrrrro', '.ipprrrrrrrrrrrrrrrrrro.', '.irrrrrrrrrrrrrrrrrrddo.', '..irrrrrrrrrrrrrrrrddo..', '..irrrrrrrrrrrrrrrdddo..', '...irrrrrrrrrrrrrdddo...', '....irrrrrrrrrrrdddo....', '.....orrrrrrrrddddo.....', '......orrrrrrddddo......', '.......orrrrddddo.......', '........orrddddo........', '.........oddddo.........', '..........oddo..........', '...........oo...........'],
    ['...rrrrrp......prrrrr...', '.rrrrrrrrpp..pprrrrrrrr.', 'rrrrr##rrpp..pprrrrrrrrr', 'rrrr##rrrrpppprrrrrrrrrr', 'rrrrrrrrrrpppprrrrrrrrrr', 'rrrrrrrrrrrpprrrrrrrrrrr', 'rrrrrrrrrrrpprrrrrrrrrrr', '.rrrrrrrrrrrddddddddddd.', '.rrrrrrrrrrdddddddddddd.', '..rrrrrrrrrddddddddddd..', '..rrrrrrrrdddddddddddd..', '...rrrrrrrddddddddddd...', '....rrrrrddddddddddd....', '.....rrrrdddddddddd.....', '......rrdddddddddd......', '.......dddddddddd.......', '........dddddddd........', '.........dddddd.........', '..........dddd..........', '...........dd...........'],
  ],
  [
    ['...............tbbt...............', '...............bbbb...............', '...............bbbb...............', '.vvvvvvvvvvv...bbbb...vvvvvvvvvvv.', 'cvvvvwwwwwwwvvv.bb.vvvwwwwwwwvvvvc', '.cwwvvvvvvvvvvwvttvwvvvvvvvvvvwwc.', '..cccwwwwwwwwvvcbbcvvwwwwwwwwccc..', '.....cccccccccc.bb.cccccccccc.....', '.......vvvvvvv..tt..vvvvvvv.......', '....vvvwwwwwwwvvbbvvwwwwwwwvvv....', '...vswwwwvvvvvvcbbcvvvvvvwwwwsv...', '..vsvvvvvvwwwwc.tt.cwwwwvvvvvvsv..', '.vvvvwwwwwwccc..bb..cccwwwwwwvvvv.', '..ccccccccc.....bb.....ccccccccc..', '................tt................', '................bb................'],
    ['.......................ccccccccc.', '................cccccccwwcssscccc', '...........cccccwwcccccccwssscccv', '........cccwwcccccwwvwwwvccccwwv.', '......cccccccvvwwvwwcccccvwwvvv..', '....ccccwwvwwwvcccccwvwwwvwwvv...', '..cccwwvwccccccwwwvwwwvwwvvv.....', 'vvvccccccwwvwwwvwwvwwwvvv........', '...vvvwwvwwvwwwvwwwvvvv..........', '......vvvwwwvvvvvvv..............', '........vvvvv....................'],
    ['......vv..................vv......', '......cvvv..............vvvc......', '......cvvwv....tttt....vwvvc......', '......cwvvvvv..tttt..vvvvvwc......', '.......cwvvwwv.bbbb.vwwvvwc.......', '........cvvvwv.bbbb.vwvvvc........', '........cwwvvwvbbbbvwvvwwc........', '.........cvvvvwvbbvwvvvvc.........', '.vvvvvv...ccwvvvttvvvwcc...vvvvvv.', 'cvvsvwwvvv..cvvvbbvvvc..vvvwwvsvvc', '.cwvvvwvwwvv.cccbbccc.vvwwvwvvvwc.', '..cvwwvvvwvwvv..tt..vvwvwvvvwwvc..', '...ccwvwwvvvvwv.bb.vwvvvvwwvwcc...', '.....cccwvwwvvvvbbvvvvwwvwccc.....', '........ccccccccttcccccccc........', '................bb................', '................bb................', '................tt................', '................bb................', '................bb................'],
  ],
  [
    ['..........ppppprrrrr..........', '.......ppprrrrrrrrrrrrr.......', '......###oorrrrrrrroo###......', '....pp###iorrddddrroi###rr....', '...prr####odd#oo#ddo####rrr...', '..prrr###io.##oo##.oi###rrrr..', '.pr#dd###io..#oo#..oi###dd#rr.', 'pd##o.###io..#oo#..oi###.o##dr', 'dd.#o.###io..#oo#..oi###.o#.dd', '...#o.###io........oi###.o#...', '...#o.###io........oi###.o#...', '......###o..........o###......', '......###o..........o###......', '.......##o..........o##.......', '.......##o..........o##.......', '.......##o..........o##.......', '........#o..........o#........', '........##o........o##........', '........##o........o##........', '.........#o........o#.........', '.........#o........o#.........', '..........#........#..........', '..........#........#..........', '...........o......o...........'],
    ['....ooo#####.', '....oii#####.', '...oiii######', '...oii#######', '...oii#######', '...oiii######', '....oii######', '....oii######', '.....oii#####', '.....oii#####', '.....oii#####', '......oi#####', '......oi#####', '......oi#####', '......oi####.', '......oi####.', '......oi####.', '......o####..', '.....oi####..', '.....dd###...', '.....drrr....', '....drrr.....', '...drrr......', '..drrr.......', '..r..........', '.p...........', '.pd..........', 'ppd..........', 'ppd..........', 'rrd..........', '.d...........'],
    ['..ooo............ooo..', '.oi##o..........o##io.', 'oii###o........o###iio', 'oi####o........o####io', 'oii###o........o###iio', '.oi####o......o####io.', '.oii###o......o###iio.', '..oi###o......o###io..', '..oii###o....o###iio..', '...oi###o....o###io...', '....oi###o..o###io....', '....oii##o..o##iio....', '.....oi###oo###io.....', '......oi###o##io......', '.......oi###oio.......', '........oi###o........', '.......o#oo###o.......', '......o##oooo##o......', '.....o#oo....oo#o.....', '...rdoo........oodr...', '.dd................dd.'],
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
