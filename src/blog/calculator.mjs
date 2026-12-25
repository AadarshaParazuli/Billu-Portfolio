const fields = [
  ['balance', 'Account balance ($)', '10000'],
  ['risk', 'Risk per trade (%)', '1'],
  ['entry', 'Entry price ($)', '50'],
  ['stop', 'Stop loss price ($)', '49'],
]
const results = [
  ['value', 'Calculated position value'],
  ['dollars', 'Planned dollar risk'],
  ['distance', 'Stop distance'],
  ['quantity', 'Order quantity'],
  ['allocation', 'Capital allocation'],
]

export const calculator = `<section class="sizing" data-position-size hidden aria-labelledby="sizing-title">
  <h3 id="sizing-title">Position Size Calculator</h3>
  <p>Calculate your position based on your planned risk.</p>
  <div class="sizing-fields">
    ${fields.map(([key, label, initial]) => `<label>${label}
      <input data-field="${key}" inputmode="decimal" autocomplete="off" spellcheck="false" required value="${initial}">
    </label>`).join('\n')}
  </div>
  <div role="status" aria-atomic="true">
    <p data-error id="sizing-error"></p>
    <dl>${results.map(([key, label]) =>
      `<div><dt>${label}</dt><dd data-output="${key}"></dd></div>`).join('\n')}</dl>
    <p data-warning hidden>This position exceeds your account balance. Check your available buying power before placing an order.</p>
  </div>
  <p class="sizing-note">Available buying power may be lower than your account balance. Round the order quantity down to the nearest increment your platform allows.</p>
  <button type="button" class="journal-link">Reset Calculator</button>
  <p class="sizing-disclaimer">This calculator is intended for educational purposes and linear positions such as stocks and spot cryptocurrency. Calculations exclude trading fees, slippage, margin requirements, and contract-specific risks. Actual losses may exceed the planned risk.</p>
</section>
<noscript><p>Enable JavaScript to use the Position Size Calculator.</p></noscript>`
