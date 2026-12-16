import { FADE, GAP } from '../../audio/player/music'
import SCREENS from '../../data/game/narration.json'
import { REST, story, type Page } from '../parts/story'

const LEAD = .6

const PAGES = SCREENS.map(({ lines, end }, i): Page => {
  let at = i ? SCREENS[i - 1].end : LEAD
  const page = (lines as [string, number][]).flatMap(([say, t]) => {
    const wait = t - at
    at = t
    return [wait, say]
  })
  return [...page, end - at - REST]
})

export function intro(done: () => void, open: () => void, cue: () => void) {
  const tale = story(PAGES, done, LEAD, 0, undefined, cue, (FADE + GAP) / 1000, 34)
  return { ...tale, begin: () => (open(), tale.begin()) }
}
