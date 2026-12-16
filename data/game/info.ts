import { FIGHT, LIFE } from '../dragonfly/fight'
import { BASE } from '../dragonfly/stats'
import { FOREST, UI } from '../look/palette'
import { GHOST } from './ghost'

type Block = [head: string, lines: (string | [before: string, after: string])[], ink?: string]
export type Page = [cat: string, sub: string, blocks: Block[], table?: boolean]

export const TINT: Record<string, string> = { g: UI.gold, r: UI.foe, o: UI.rare, b: UI.aim, y: UI.vigor }

const LOSS = `{r:lose ${FIGHT.loss}%}`

export const INFO: Page[] = [
  ['How to Play', '', [
    ['Progression', ['Hunt prey, collect {lifeblood (LB)}, train your Dragonflies, discover more prey and areas, {o:evolve} into a higher being, take back the sky.']],
    ['Details', [["At the {Lair}, buy semi-permanent upgrades to progress between runs (a {'run'} is the time between entering an area and returning to the {Lair}).", "Buy semi-permanent {Lair} upgrades at any time to progress between runs (a {'run'} lasts until every Dragonfly has fallen)."],'If you feel that your progression is slowing down, {o:Evolve} that give {multiplicative} bonuses or unlock further capabilities.']],
    ['Death', [`You will ${LOSS} of your currently collected {LB} if you lose all of your Dragonflies.`, ['If you return to {Lair} even with 1 Dragonflies out of many, it counts as a successful run, and all of your Dragonflies will return the next run.', `A fallen Dragonfly respawns ${LIFE.egg} seconds later while another one is still alive.`]]],
  ]],
  ['Dragonflies', '', [
    ['Bite', ['Bites the prey it holds once a second']],
    ['Stamina', ['Flying uses stamina', 'At 0 the Dragonfly lets go of its prey and flies to a rest spot', 'It hunts again when stamina is full']],
    ['Health', ['A Dragonfly at 0 health {r:dies}', ['It returns on the next run', `It respawns ${LIFE.egg} seconds later`]]],
    ['Stats', ['Click a Dragonfly to see its stats']],
  ]],
  ['Prey', 'General', [['', ['Stronger prey generally tend to scale at a constant pace in terms of health and damage.', 'On the other hand, {LB} scales faster than health or damage.', "Therefore, it's generally wiser to be hunting the most difficult prey you can unlock.", "Once you've progressed a bit into the game, it's a good idea to stack some multiples for your damage and health early in the run before unlocking the most difficult prey.", "Remember to pay attention to every prey's info panel."]]]],
  ['Prey', 'Rare', [['', ['Either the most recently unlocked prey, or the one before will spawn as the {"Rare Prey"}.', 'You will be able to tell these prey and their rarity by their color.', 'There are 3 levels to them.', 'Rarer prey gives more {LB} and are stronger.', "You can choose to farm them if you're pushing for an unlock.", 'Each rare kill multiplies all {LB} earned this run by its {Kill bonus}.']]], true],
  ['Prey', 'Golden', [['Golden prey', [`Pays x${BASE.rich} {LB}`, 'Needs {Golden Luck} from the {Lair}', '{Golden Blood} from the {Lair} raises the pay'], FOREST.yellow]]],
  ['Prey', 'Ghost', [['Ghost prey', [`Pays x${GHOST.pay} {LB}`, 'Needs {Ghost Prey} from the {Lair}', `One comes every ${GHOST.every} seconds`, `It leaves after ${GHOST.life} seconds`, `${Math.round(GHOST.speed * 100 - 100)}% faster than the real prey`, '{Auto Target} never picks it', "Mark it with {'A'}", 'A ghost prey can be golden too'], GHOST.ink]]],
  ['Lair', '', [
    ['Anatomy', ['Damage, health, speed, turning, stamina and rest']],
    ['Instinct', ['Abilities, such as {Dart} and {Auto Target}']],
    ['Swarm', ['More Dragonflies and teamwork upgrades']],
    ['Appetite', ['More {LB} from kills']],
    ['Wildlife', ['More prey and area bonuses']],
    ['', ['Buy upgrades at any time from the panel on the left of the screen', ['Hold the Lair button to return to the Lair and end the run', ''],'Some objectives expand the Lair with more upgrades']],
  ]],
  ['Lifeblood', '', [
    ['Earn', ['Kills and objectives pay {LB}', 'Stronger prey pay more']],
    ['Spend', ['Upgrades and prey, in the panel on the left of the screen']],
    ['Keep', [['Returning to the {Lair} keeps all your {LB}', 'Spend your {LB} before every Dragonfly falls']]],
    ['Lose', [`If every Dragonfly dies, you ${LOSS} of your {LB}`]],
  ]],
  ['Glossary', '', [
    ['LB', ['Lifeblood']],
    ['Run', [['The time between entering an area and returning to the Lair', 'The time between entering an area and every Dragonfly falling']]],
    ['Additive', ['Value gained is added to the total']],
    ['Multiplicative', ['Value gained is multiplied to the total']],
    ['Flat', ['Added after modification']],
    ['Of base', ['Counted from the starting stat, before upgrades']],
  ]],
]
