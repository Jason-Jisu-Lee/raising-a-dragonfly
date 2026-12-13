import { grow, morph, save } from './save'

export function shed() {
  morph.t = 0
  save.slain = []
  grow()
}
