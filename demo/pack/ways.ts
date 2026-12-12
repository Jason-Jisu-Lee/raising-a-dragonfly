import { glide } from './glide'
import { line } from './line'
import { now } from './now'
import { strike } from './strike'

export const WAYS = [
  { name: 'Now', line: 'Snaps to the leader angle plus a fixed side the frame it bites, as the game does today.', go: now },
  { name: 'Glide in', line: 'Bites where it lands, then slides and turns along a short arc around the prey into the free side nearest its approach, over 0.3 s.', go: glide },
  { name: 'Line up', line: 'Picks the free side nearest its approach early and steers onto that side, so it arrives already facing in. A tiny settle at contact.', go: line },
  { name: 'Hover and strike', line: 'Lines up just short of its side, hovers to face in, draws back, then darts in to bite with a small overshoot.', go: strike },
]
