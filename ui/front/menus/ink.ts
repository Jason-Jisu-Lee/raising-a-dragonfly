import type { Item } from '../../parts/menu'
import { width } from '../../text/text'

export const EDGE = '#0b1716'

export const wide = (items: Item[]) => Math.max(...items.map(it => width(it.label)))
