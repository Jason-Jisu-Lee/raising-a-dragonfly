import { save, store } from '../../core/save/save'
import { listed, seen } from './rules'

const shown = () => listed(false).flatMap(t => t.items.filter(it => !it.off && seen(t.name, it)).map(it => it.name))

export function spot() {
  const now = shown()
  if (save.known.length) save.fresh = [...save.fresh, ...now.filter(n => !save.known.includes(n))]
  save.known = [...new Set([...save.known, ...now])]
  store()
}

export const novel = (name: string) => save.fresh.includes(name)

export function noted(name: string) {
  if (!novel(name)) return
  save.fresh = save.fresh.filter(n => n !== name)
  store()
}
