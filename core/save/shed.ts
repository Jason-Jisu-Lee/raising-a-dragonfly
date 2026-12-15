import { morph, save } from './save'

export function shed() {
  Object.assign(morph, { t: 0, n: 0 })
  save.slain = []
}
