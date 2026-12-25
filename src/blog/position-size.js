// One common scale keeps price differences and buying-power comparisons exact,
// even for small fractional prices. Inputs stay in the current document.
const scale = 10n ** 18n
const labels = {
  balance: 'Account balance',
  risk: 'Risk per trade',
  entry: 'Entry price',
  stop: 'Stop loss price',
}

function decimal(input) {
  const value = String(input).trim()
  if (value.length > 40 || !/^(?:(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d{0,18})?|\.\d{1,18})$/.test(value)) return null
  const [whole, fraction = ''] = value.replaceAll(',', '').split('.')
  return BigInt(whole + fraction.padEnd(18, '0'))
}

const display = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 })
function rounded(n, d) {
  const value = Number(n) / Number(d)
  return value > 0 && value < 0.01 ? String(+value.toPrecision(4)) : display.format(value)
}

function units(n, d) {
  // Truncate fractional units instead of rounding the suggested size up.
  const whole = n / d
  const remainder = n % d
  if (!remainder) return whole.toLocaleString('en-US')
  const digits = (remainder * scale / d).toString().padStart(18, '0').replace(/0+$/, '')
  if (!digits) return '<0.000000000000000001'
  const precision = Math.max(8, digits.search(/[1-9]/) + 5)
  return whole.toLocaleString('en-US') + '.' + digits.slice(0, precision).replace(/0+$/, '')
}

export function positionSize(values) {
  const numbers = {}
  for (const [key, label] of Object.entries(labels)) {
    const value = decimal(values[key])
    if (value === null && /\.\d{19,}$/.test(String(values[key]).trim()))
      return { field: key, error: label + ' supports up to 18 decimal places.' }
    if (value === null || (key !== 'risk' && value === 0n))
      return { field: key, error: label + (key === 'risk'
        ? ' must be a number from 0 to 100.'
        : ' must be a number greater than zero.') }
    if (key === 'risk' && value > 100n * scale)
      return { field: key, error: 'Risk per trade cannot exceed 100%.' }
    numbers[key] = value
  }
  const { balance, risk, entry, stop } = numbers
  if (entry === stop) return { field: 'stop', error: 'Stop loss price must differ from the entry price.' }
  const distance = entry > stop ? entry - stop : stop - entry
  const riskNumerator = balance * risk
  const quantityDenominator = 100n * scale * distance
  return {
    value: '$' + rounded(riskNumerator * entry, quantityDenominator * scale),
    dollars: '$' + rounded(riskNumerator, 100n * scale * scale),
    distance: rounded(distance * 100n, entry) + '%',
    quantity: units(riskNumerator, quantityDenominator) +
      (riskNumerator === quantityDenominator ? ' unit' : ' units'),
    allocation: rounded(risk * entry, scale * distance) + '%',
    exceeds: risk * entry > quantityDenominator,
  }
}

function mount(panel) {
  const inputs = [...panel.querySelectorAll('input')]
  const results = panel.querySelector('dl')
  const error = panel.querySelector('[data-error]')
  const warning = panel.querySelector('[data-warning]')
  const outputs = panel.querySelectorAll('[data-output]')
  const motion = matchMedia('(prefers-reduced-motion: no-preference)')
  function update(animate = true) {
    const result = positionSize(Object.fromEntries(inputs.map(i => [i.dataset.field, i.value])))
    for (const i of inputs) {
      if (result.field === i.dataset.field) {
        i.setAttribute('aria-invalid', 'true')
        i.setAttribute('aria-describedby', error.id)
      } else {
        i.removeAttribute('aria-invalid')
        i.removeAttribute('aria-describedby')
      }
    }
    error.textContent = result.error || ''
    warning.hidden = !result.exceeds
    results.hidden = !!result.error
    if (result.error) return
    for (const output of outputs) {
      const value = result[output.dataset.output]
      if (output.textContent === value) continue
      output.textContent = value
      if (animate && motion.matches && output.animate) {
        output.getAnimations().forEach(animation => animation.cancel())
        output.animate([{ opacity: 0.65, transform: 'translateY(2px)' }, { opacity: 1, transform: 'none' }], 170)
      }
    }
  }
  panel.addEventListener('input', () => update())
  panel.querySelector('button').addEventListener('click', () => {
    for (const input of inputs) input.value = input.defaultValue
    update()
    inputs[0].focus({ preventScroll: true })
  })
  update(false)
  panel.hidden = false
}

if (typeof document !== 'undefined') document.querySelectorAll('[data-position-size]').forEach(mount)
