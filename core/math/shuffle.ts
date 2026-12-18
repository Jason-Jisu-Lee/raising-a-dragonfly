export function shuffle<T>(n: T[]) {
  for (let i = n.length; i-- > 1;) {
    const j = Math.random() * (i + 1) | 0
    ;[n[i], n[j]] = [n[j], n[i]]
  }
  return n
}
