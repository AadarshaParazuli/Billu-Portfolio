import assert from 'node:assert/strict'
import { positionSize } from '../src/blog/position-size.js'

const defaults = { balance: '10000', risk: '1', entry: '50', stop: '49' }
assert.deepEqual(positionSize(defaults), {
  value: '$5,000', dollars: '$100', distance: '2%', quantity: '100 units',
  allocation: '50%', exceeds: false,
})
for (const [balance, entry, stop, value, quantity, exceeds] of [
  ['20000', '100', '96', '$5,000', '50 units', false],
  ['10000', '100', '95', '$2,000', '20 units', false],
  ['10000', '100', '99.50', '$20,000', '200 units', true],
  ['10,000', '100', '101', '$10,000', '100 units', false],
  ['1000', '60000', '58000', '$300', '0.005 units', false],
  ['100', '0.00000001', '0.0000000099', '$100', '10,000,000,000 units', false],
]) {
  const out = positionSize({ ...defaults, balance, entry, stop })
  assert.deepEqual([out.value, out.quantity, out.exceeds], [value, quantity, exceeds])
}
assert.equal(positionSize({ ...defaults, risk: '100' }).dollars, '$10,000')
assert.equal(positionSize({ ...defaults, risk: '0' }).quantity, '0 units')
assert.equal(positionSize({ ...defaults, stop: '47' }).quantity, '33.33333333 units')
assert.equal(positionSize({ ...defaults, balance: '100' }).quantity, '1 unit')
assert.equal(positionSize({ ...defaults, entry: '0.0000000000000000001' }).field, 'entry')
for (const key of Object.keys(defaults)) {
  const bad = ['', ' ', '-1', 'NaN', 'Infinity', '1.2.3', '2,5', undefined]
  if (key !== 'risk') bad.push('0')
  else bad.push('100.01')
  for (const value of bad) {
    const out = positionSize({ ...defaults, [key]: value })
    assert.equal(out.field, key)
    assert(out.error && !out.value)
  }
}
assert.equal(positionSize({ ...defaults, stop: '50.0' }).field, 'stop')
console.log('PASS • Position values, fractional units, stop distances, capital warnings and invalid inputs.')
