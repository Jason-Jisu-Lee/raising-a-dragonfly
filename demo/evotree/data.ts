export type Node = { id: string; cats: number[]; name: string; says: string[]; art: string; cost: number; needs: string[] }
type Raw = [name: string, says: string, art: string]

export const EP = 16, STEP = [2, 4, 7], PAIR = 10, ALL = 25
export const rootCost = (lv: number) => Math.round(3 * 1.4 ** lv)

export const CATS = [
  { name: 'Body', ink: '#6bd26a', art: 'Thick Skin' },
  { name: 'Wings', ink: '#8fd3ff', art: 'Long Wings' },
  { name: 'Fangs', ink: '#e0603c', art: 'Sharp Jaws' },
]

const ROOTS: Raw[] = [
  ['Meganeura Blood', '+1 base health', ''],
  ['Direct Flight Muscles', '+2 cm/s base speed|+5 deg/s base turning', ''],
  ['Labial Mask', '+1 base damage', ''],
]

const ARMS: Record<string, Raw[]> = {
  '01': [['Tracheal Sacs', '+50% of base stamina', 'Efficient Lungs'], ['Fat Body', 'Rests twice as fast', 'Fast Recovery'], ['Giant Thorax', 'Flying uses no stamina above half health', 'Second Wind']],
  '02': [['Sclerotized Cuticle', '+1 armor', 'Hard Shell'], ['Gut Symbionts', 'Every kill restores 1 health', 'Blood Rush'], ['Hemolymph Clotting', 'Mend works during a fight', 'Slow Mend']],
  '0': [['Pruinescence', 'Takes 20% less damage', 'Strong Heart'], ['Regeneration', 'Survives a killing blow once a run', 'Clean Molt']],
  '10': [['Resilin Hinges', 'Flying uses 50% less stamina', 'Refuel'], ['Warm Muscle', 'Speed builds up while flying', 'Frenzy'], ['Globe Skimmer Blood', 'No rest needed during a chase', 'Migration']],
  '12': [['Pterostigma', 'Turning holds at top speed', 'Formation'], ['Wing Nodus', 'Dart reaches 50% farther', 'Dart'], ['Reverse Flight', 'A missed prey is caught without a loop', 'Evasion']],
  '1': [['Corrugated Wings', '+25% of base speed', 'Wing Clip'], ['Six Wings', 'Grows a third pair of wings|+50% of base speed', 'Longer Wings']],
  '20': [['Serrated Mandibles', 'Every bite leaves a bleed', 'Bleed'], ['Extra-oral Digestion', 'Held prey lose health between bites', 'Drain'], ['Mandible Molars', 'Bites ignore armor', 'Double Bite']],
  '21': [['Target Neurons', 'Flies to where the prey is heading', 'Auto Target'], ['Leg Basket', 'The catch inflicts a bite', 'Clamp'], ['Ultraviolet Eyes', 'Ghost, Golden and Rare prey take x2 damage', 'Compound Eyes']],
  '2': [['Raptorial Forelegs', 'Held prey cannot strike back', 'Death Grip'], ['Stag Mandibles', 'x2 damage against the strongest prey', 'Sharper Jaws']],
}

const FUSED: [id: string, cats: number[], ...Raw][] = [
  ['p01', [0, 1], 'Endothermy', 'A large body holds the heat of its flight muscles|+1% speed for each point of health', 'Adaptation'],
  ['p12', [1, 2], 'Descending Neurons', 'The eyes steer the wings|A Dart that kills resets its cooldown', 'Sixth Sense'],
  ['p02', [0, 2], 'Bite Force', 'A bigger head carries bigger jaw muscles|+1 damage for every 10 health', 'Counter'],
]

export function build(fork: boolean) {
  const tip = fork ? 1 : 2, nodes: Node[] = ROOTS.map(([name, says], c) => ({ id: 'r' + c, cats: [c], name, says: says.split('|'), art: '', cost: 0, needs: [] }))
  for (const [arm, list] of Object.entries(ARMS)) list.forEach(([name, says, art], i) => nodes.push({
    id: `${arm}.${i}`, cats: [+arm[0]], name, says: says.split('|'), art, cost: STEP[fork && i ? 1 : i] + (arm.length < 2 && i ? 2 : 0),
    needs: [i ? `${arm}.${fork ? 0 : i - 1}` : 'r' + arm[0]],
  }))
  for (const [id, cats, name, says, art] of FUSED) nodes.push({ id, cats, name, says: says.split('|'), art, cost: PAIR, needs: [`${cats[0]}${cats[1]}.${tip}`, `${cats[1]}${cats[0]}.${tip}`] })
  nodes.push({ id: 'tri', cats: [0, 1, 2], name: 'Griffinfly', says: ['Takes the form of its giant ancestor', 'x2 damage, health and speed'], art: 'Dragonfly', cost: ALL, needs: ['0.1', '1.1', '2.1'] })
  return { nodes, by: Object.fromEntries(nodes.map(n => [n.id, n])) as Record<string, Node> }
}

export type Tree = ReturnType<typeof build>
