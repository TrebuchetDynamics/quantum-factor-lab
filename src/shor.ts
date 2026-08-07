export type OrbitPoint = { x: number; value: number }

export function gcd(a: number, b: number): number {
  while (b) [a, b] = [b, a % b]
  return Math.abs(a)
}

export function modularOrbit(base: number, modulus: number): OrbitPoint[] {
  if (!Number.isInteger(base) || !Number.isInteger(modulus) || base < 1 || modulus < 2) {
    throw new Error('Base and modulus must be positive integers.')
  }

  const orbit = [{ x: 0, value: 1 }]
  let value = 1

  for (let x = 1; x <= modulus; x += 1) {
    value = (value * base) % modulus
    orbit.push({ x, value })
    if (value === 1) return orbit
  }

  throw new Error('No period found for this base and modulus.')
}

export function idealQftPeaks(stateCount: number, period: number): number[] {
  if (!Number.isInteger(stateCount) || !Number.isInteger(period) || period < 1 || stateCount % period !== 0) {
    throw new Error('The state count must be a positive multiple of the period.')
  }
  const spacing = stateCount / period
  return Array.from({ length: period }, (_, index) => index * spacing)
}

export function factorsFromPeriod(base: number, modulus: number, period: number): [number, number] {
  if (period % 2 !== 0) throw new Error('The period must be even.')
  const halfPower = base ** (period / 2)
  const factors = [gcd(halfPower - 1, modulus), gcd(halfPower + 1, modulus)].sort((a, b) => a - b)
  if (factors[0] === 1 || factors[1] === modulus) throw new Error('This base produced only trivial factors.')
  return factors as [number, number]
}
