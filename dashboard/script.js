const byId = (id) => document.getElementById(id);
const payload = typeof PORT_ALDER === 'undefined' ? null : PORT_ALDER;
const { hotels, performance, decisions, reviews, scenarios } = payload ?? {
  hotels: {}, performance: [], decisions: [], reviews: [], scenarios: {}
};
const hotelInput = byId('hotel');
const tierInput = byId('category');
const yearInput = byId('month');
const sortInput = byId('sort');
const tiers = [...new Set(Object.values(hotels).map((hotel) => hotel.tier))].sort();
const years = [...new Set(performance.map((record) => record.month.slice(0, 4)))].sort();
const money = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'USD', maximumFractionDigits: 2 });
const monthFormat = new Intl.DateTimeFormat('pt-BR', { month: 'short', year: '2-digit', timeZone: 'UTC' });
const percent = new Intl.NumberFormat('pt-BR', { style: 'percent', maximumFractionDigits: 1 });
const number = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 });
const format = (value, formatter) => value === null ? '—' : formatter.format(value);
const monthLabel = (month) => monthFormat.format(new Date(month + '-01'));
const total = (rows, field) => rows.reduce((sum, row) => sum + row[field], 0);
const rgi = (record) => record.peer_cents ? 100 * record.room_cents / record.peer_cents : null;
const ordering = {
  recent: (a, b) => b.month.localeCompare(a.month),
  value: (a, b) => b.revenue_cents - a.revenue_cents,
  rgi: (a, b) => (rgi(a) ?? Number.MAX_VALUE) - (rgi(b) ?? Number.MAX_VALUE)
};

function ratio(rows, numerator, denominator) {
  const divisor = total(rows, denominator);
  return divisor ? total(rows, numerator) / divisor : null;
}

tiers.forEach((tier) => tierInput.add(new Option(tier, tier)));
Object.entries(hotels).sort(([, a], [, b]) => a.name.localeCompare(b.name))
  .forEach(([id, hotel]) => hotelInput.add(new Option(hotel.name, id)));
years.forEach((year) => yearInput.add(new Option(year, year)));

const charts = {};
const actions = { raise: 'Subir', hold: 'Manter', lower: 'Reduzir' };
const palette = ['#1867bd', '#178470', '#da831d', '#6954b0', '#287a9a'];

function updateChart(id, type, labels, datasets, axisFormat) {
  const canvas = byId(id);
  const description = datasets.map(({ label, data, display }) =>
    label + '. ' + labels.map((name, index) => name + ': ' + (display?.[index] ?? axisFormat(data[index]))).join('; ')
  ).join('. ');
  canvas.setAttribute('aria-label', description);

  if (charts[id]) {
    charts[id].data.labels = labels;
    charts[id].data.datasets = datasets;
    charts[id].update('none');
    return;
  }

  charts[id] = new Chart(canvas, {
    type,
    data: { labels, datasets },
    options: {
      animation: false,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: type === 'doughnut' || datasets.length > 1, position: 'bottom' },
        tooltip: { callbacks: { label: (item) =>
          item.dataset.label + ': ' + (item.dataset.display?.[item.dataIndex] ?? axisFormat(item.raw)) } }
      },
      scales: type === 'doughnut' ? {} : {
        y: { beginAtZero: true, max: id === 'actions' ? 100 : undefined, ticks: { callback: axisFormat } }
      }
    }
  });
}

function replaceList(id, lines) {
  const items = lines.map((line) => {
    const item = document.createElement('li');
    item.textContent = line;
    return item;
  });
  byId(id).replaceChildren(...items);
}

function renderCharts(performanceRows, decisionRows, reviewRows) {
  const months = [...new Set(performanceRows.map((record) => record.month))].sort();
  const monthly = months.map((month) => performanceRows.filter((record) => record.month === month));
  updateChart('trend', 'line', months.map(monthLabel), [
    { label: 'Hotéis selecionados', data: monthly.map((rows) => ratio(rows, 'room_cents', 'available') / 100), borderColor: palette[0] },
    { label: 'Concorrentes diretos', data: monthly.map((rows) => ratio(rows, 'peer_cents', 'available') / 100), borderColor: palette[1], borderDash: [5, 4] }
  ], (value) => money.format(value));

  const actionTotals = Object.keys(actions).map((action) => {
    const records = decisionRows.filter((row) => row.action === action);
    return { count: total(records, 'count'), better: total(records, 'better') };
  });
  const actionDisplay = actionTotals.map(({ count, better }) => count
    ? percent.format(better / count) + ' (' + better + ' de ' + count + ')'
    : 'Sem decisões');
  updateChart('actions', 'bar', Object.values(actions), [{
    label: 'Melhora observada',
    data: actionTotals.map(({ count, better }) => count ? 100 * better / count : null),
    display: actionDisplay,
    backgroundColor: palette.slice(0, 3),
    borderRadius: 5
  }], (value) => percent.format(value / 100));
  replaceList('action-counts', Object.values(actions).map((label, index) => label + ': ' + actionDisplay[index]));

  const ratings = [1, 2, 3, 4, 5];
  updateChart('ratings', 'doughnut', ratings.map((rating) => 'Nota ' + rating), [{
    label: 'Avaliações',
    data: ratings.map((rating) => total(reviewRows.filter((row) => row.rating === rating), 'count')),
    backgroundColor: palette
  }], (value) => number.format(value));

  const issues = new Map();
  for (const record of reviewRows.filter((row) => row.rating <= 2)) {
    issues.set(record.scenario, (issues.get(record.scenario) ?? 0) + record.count);
  }
  const top = [...issues].sort((a, b) => b[1] - a[1]).slice(0, 3);
  replaceList('review-issues', top.length
    ? top.map(([id, count]) => scenarios[id] + ': ' + number.format(count))
    : ['Sem avaliações com nota 1 ou 2 no recorte.']);
}

function render() {
  const matches = (row) =>
    (!hotelInput.value || row.hotel === hotelInput.value) &&
    (!tierInput.value || hotels[row.hotel].tier === tierInput.value) &&
    (!yearInput.value || row.month.startsWith(yearInput.value));
  const filtered = performance.filter(matches);
  const hasRows = filtered.length > 0;
  byId('revenue').textContent = hasRows ? money.format(total(filtered, 'revenue_cents') / 100) : '—';
  byId('sales').textContent = format(ratio(filtered, 'sold', 'available'), percent);
  const adr = ratio(filtered, 'room_cents', 'sold');
  const revpar = ratio(filtered, 'room_cents', 'available');
  byId('average').textContent = adr === null ? '—' : money.format(adr / 100);
  byId('revpar').textContent = revpar === null ? '—' : money.format(revpar / 100);

  const notice = byId('notice');
  notice.hidden = hasRows && Boolean(window.Chart);
  if (!payload) {
    notice.textContent = 'Os dados do painel não carregaram. Confira se o arquivo dados.js está junto da página.';
  } else {
    notice.textContent = hasRows
      ? 'Os gráficos não carregaram. Confira se a pasta vendor está junto do painel.'
      : 'Nenhum registro encontrado para estes filtros.';
  }
  document.querySelector('.charts').hidden = !window.Chart || !hasRows;
  if (hasRows && window.Chart) renderCharts(filtered, decisions.filter(matches), reviews.filter(matches));

  const sorted = [...filtered].sort(ordering[sortInput.value]);
  const rows = byId('rows');
  rows.replaceChildren();
  for (const record of sorted) {
    const row = rows.insertRow();
    const hotel = hotels[record.hotel];
    const cells = [monthLabel(record.month), hotel.name, hotel.tier,
      money.format(record.revenue_cents / 100), format(rgi(record), number)];
    for (const value of cells) row.insertCell().textContent = value;
  }
  if (!hasRows) {
    const cell = rows.insertRow().insertCell();
    cell.colSpan = 5;
    cell.textContent = payload ? 'Nenhum registro para exibir.' : 'Dados indisponíveis.';
  }
}

for (const input of [hotelInput, tierInput, yearInput, sortInput]) {
  input.disabled = !payload;
  input.addEventListener('change', render);
}

render();
