const filters = document.querySelector('[data-filters]');
if (filters) {
  const table = document.querySelector('#results-table');
  const choices = [...filters.querySelectorAll('[data-filter]')];
  const cells = [...table.querySelectorAll('[data-sample]')];
  const status = document.querySelector('#filter-status');

  function applyFilter(sample, updateUrl) {
    const selected = choices.find((choice) => choice.dataset.filter === sample) || choices[0];
    const showAll = selected.dataset.filter === 'all';
    choices.forEach((choice) => choice.setAttribute('aria-pressed', String(choice === selected)));
    cells.forEach((cell) => { cell.hidden = !showAll && cell.dataset.sample !== selected.dataset.filter; });
    table.toggleAttribute('data-filtered', !showAll);
    if (!updateUrl) return;
    const url = new URL(window.location.href);
    if (showAll) url.searchParams.delete('sample');
    else url.searchParams.set('sample', selected.dataset.filter);
    window.history.replaceState(null, '', url);
    status.textContent = '当前显示：' + selected.textContent;
  }

  filters.hidden = false;
  applyFilter(new URLSearchParams(window.location.search).get('sample'), false);
  choices.forEach((choice) => choice.addEventListener('click', () => applyFilter(choice.dataset.filter, true)));
}

const calculator = document.querySelector('#calculator');
if (calculator) {
  const money = new Intl.NumberFormat('zh-CN', { style: 'currency', currency: 'CNY' });
  const number = new Intl.NumberFormat('zh-CN', { maximumFractionDigits: 2 });
  const queue = Array.from(calculator.querySelectorAll('input'));
  const presets = [...calculator.querySelectorAll('[data-volume]')];
  const result = document.querySelector('#calculation-result');
  const validation = document.querySelector('#calculation-error');
  const announcement = document.querySelector('#cost-announcement');
  const output = {
    total: document.querySelector('#amount-total'),
    software: document.querySelector('#amount-software'),
    processing: document.querySelector('#amount-processing'),
    review: document.querySelector('#amount-review'),
    hours: document.querySelector('#review-hours'),
  };
  const costSlices = document.querySelectorAll('.cost-track span');

  function inputError(input) {
    if (input.validity.badInput || input.validity.valueMissing) return '请输入数字。';
    if (input.validity.rangeUnderflow) return '请输入 0 或更大的数值。';
    if (input.validity.rangeOverflow) return '请输入不超过 ' + number.format(Number(input.max)) + ' 的数值。';
    if (input.validity.stepMismatch) return input.step === '1' ? '请输入整数。' : '最多保留两位小数。';
    return '';
  }

  function render({ focusError = false, speak = false } = {}) {
    let firstInvalid;
    for (const input of queue) {
      const error = inputError(input);
      const message = document.getElementById(input.getAttribute('aria-describedby'));
      input.setAttribute('aria-invalid', String(Boolean(error)));
      message.hidden = !error;
      message.textContent = error;
      if (error && !firstInvalid) firstInvalid = input;
    }

    const fields = calculator.elements;
    const quantity = fields.documents.valueAsNumber;
    presets.forEach((preset) => preset.setAttribute('aria-pressed', String(Number(preset.dataset.volume) === quantity)));
    validation.hidden = !firstInvalid;
    result.hidden = Boolean(firstInvalid);
    if (firstInvalid) {
      announcement.textContent = '';
      if (focusError) firstInvalid.focus();
      return;
    }

    const software = fields.fixed.valueAsNumber;
    const processing = quantity * fields.unit.valueAsNumber;
    const reviewHours = quantity * (fields.rate.valueAsNumber / 100) * fields.minutes.valueAsNumber / 60;
    const review = reviewHours * fields.hourly.valueAsNumber;
    const total = software + processing + review;
    output.total.textContent = money.format(total);
    output.software.textContent = money.format(software);
    output.processing.textContent = money.format(processing);
    output.review.textContent = money.format(review);
    output.hours.textContent = number.format(reviewHours) + ' 小时／月';
    [software, processing, review].forEach((amount, index) => {
      costSlices[index].style.flexGrow = total ? String(amount / total) : '0';
    });
    if (speak) announcement.textContent = '每月预算 ' + money.format(total) + '，人工复核 ' + output.hours.textContent;
  }

  calculator.querySelector('[data-presets]').hidden = false;
  calculator.addEventListener('input', () => render());
  calculator.addEventListener('reset', () => requestAnimationFrame(() => render({ speak: true })));
  calculator.addEventListener('submit', (event) => {
    event.preventDefault();
    render({ focusError: true, speak: true });
  });
  presets.forEach((preset) => preset.addEventListener('click', () => {
    calculator.elements.documents.value = preset.dataset.volume;
    render({ speak: true });
  }));
  render();
}