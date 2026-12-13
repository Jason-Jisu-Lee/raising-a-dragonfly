type Zone = [id: string, x: number, y: number, w: number, h: number]

export type Zones = ReturnType<typeof zones>

export function zones() {
  let next: Zone[] = [], last: Zone[] = []
  return {
    add(id: string, x: number, y: number, w: number, h: number, top = -1e9, low = 1e9) {
      const a = Math.max(y, top), b = Math.min(y + h, low)
      if (b > a) next.push([id, x, a, w, b - a])
    },
    at: (x: number, y: number) => last.filter(([, a, b, w, h]) => x >= a && x < a + w && y >= b && y < b + h).pop()?.[0] ?? '',
    flip: () => void ([last, next] = [next, []]),
  }
}
