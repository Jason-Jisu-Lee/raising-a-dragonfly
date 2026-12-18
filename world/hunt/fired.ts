export const FIRED: Record<string, number> = {}

export const fire = (k: string, on: unknown = true) => void (on && (FIRED[k] = performance.now() / 1000))
