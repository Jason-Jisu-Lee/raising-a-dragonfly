export type Node = { id: string; cat: number; name: string; says: string[]; art: string; cost: number; needs: string[] }
type Raw = [name: string, says: string, art: string]

export const EP = 16, STEP = [2, 4, 7], GAIN = { speed: 5, turn: 20, stamina: 10 }
export const rootCost = (lv: number) => Math.round(3 * 1.4 ** lv)

export const CATS = [
  { name: 'Body', ink: '#6bd26a' },
  { name: 'Wings', ink: '#8fd3ff' },
  { name: 'Fangs', ink: '#e0603c' },
]

const ROOTS = [
  ['Meganeura Blood', '+1 base health'],
  ['Synthorax', `+${GAIN.speed} cm/s base speed|+${GAIN.turn} deg/s base turning|+${GAIN.stamina} base stamina`],
  ['Labial Mask', '+1 base damage'],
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

export function build() {
  const nodes: Node[] = ROOTS.map(([name, says], c) => ({ id: 'r' + c, cat: c, name, says: says.split('|'), art: '', cost: 0, needs: [] }))
  for (const [arm, list] of Object.entries(ARMS)) list.forEach(([name, says, art], i) => nodes.push({
    id: `${arm}.${i}`, cat: +arm[0], name, says: says.split('|'), art, cost: STEP[i] + (arm.length < 2 && i ? 2 : 0), needs: [i ? `${arm}.${i - 1}` : 'r' + arm[0]],
  }))
  return { nodes, by: Object.fromEntries(nodes.map(n => [n.id, n])) as Record<string, Node> }
}

export type Tree = ReturnType<typeof build>
