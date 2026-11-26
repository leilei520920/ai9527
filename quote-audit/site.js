document.querySelectorAll('[data-example]').forEach((frame) => {
  const buttons = Array.from(frame.querySelectorAll('[data-view]'));
  const panels = Array.from(frame.querySelectorAll('[data-panel]'));
  function show(view) {
    for (const button of buttons) button.setAttribute('aria-pressed', String(button.dataset.view === view));
    for (const panel of panels) panel.hidden = panel.dataset.panel !== view;
  }
  for (const button of buttons) button.addEventListener('click', () => show(button.dataset.view));
});

const calculator = document.querySelector('#calculator');
if (calculator) {
  const money = new Intl.NumberFormat('zh-CN', { style: 'currency', currency: 'CNY' });
  const hours = new Intl.NumberFormat('zh-CN', { maximumFractionDigits: 2 });
  const result = document.querySelector('#calculation-result');
  function render() {
    const fields = calculator.elements;
    if (!calculator.checkValidity()) {
      result.hidden = true;
      document.querySelector('#calculation-error').hidden = false;
      return;
    }
    document.querySelector('#calculation-error').hidden = true;
    result.hidden = false;
    const documents = fields.documents.valueAsNumber;
    const software = fields.fixed.valueAsNumber;
    const processing = documents * fields.unit.valueAsNumber;
    const minutes = documents * (fields.rate.valueAsNumber / 100) * fields.minutes.valueAsNumber;
    const review = minutes / 60 * fields.hourly.valueAsNumber;
    const amounts = { software, processing, review, total: software + processing + review };
    for (const [name, amount] of Object.entries(amounts)) {
      document.querySelector('#amount-' + name).textContent = money.format(amount);
    }
    document.querySelector('#review-hours').textContent = hours.format(minutes / 60) + ' 小时／月';
  }
  calculator.addEventListener('input', render);
  calculator.addEventListener('reset', () => requestAnimationFrame(render));
  calculator.addEventListener('submit', (event) => {
    event.preventDefault();
    render();
  });
  render();
}