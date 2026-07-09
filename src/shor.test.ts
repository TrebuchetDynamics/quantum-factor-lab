import assert from 'node:assert/strict'
import test from 'node:test'
import { factorsFromPeriod, modularOrbit } from './shor.ts'

test('the guided orbit factors 15', () => {
  assert.deepEqual(modularOrbit(2, 15), [
    { x: 0, value: 1 },
    { x: 1, value: 2 },
    { x: 2, value: 4 },
    { x: 3, value: 8 },
    { x: 4, value: 1 },
  ])
  assert.deepEqual(factorsFromPeriod(2, 15, 4), [3, 5])
})
