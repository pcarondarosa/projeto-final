const byId = (id) => document.getElementById(id);
const dataset = typeof PORT_ALDER === 'undefined' ? null : PORT_ALDER;
const payload = dataset?.version === 2 ? dataset : null;
const { hotels, performance, decisions, reviews, scenarios } = payload ?? {
  hotels: {}, performance: [], decisions: [], reviews: [], scenarios: {}
};

const hotelInput = byId('hotel');
const tierInput = byId('category');
const yearInput = byId('month');
const sortInput = byId('sort');
const tableInput = byId('table-view');
const reviewsInput = byId('review-view');
const filters = [hotelInput, tierInput, yearInput];

const money = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'USD', maximumFractionDigits: 2 });
const monthFormat = new Intl.DateTimeFormat('pt-BR', { month: 'short', year: '2-digit', timeZone: 'UTC' });
const percent = new Intl.NumberFormat('pt-BR', { style: 'percent', maximumFractionDigits: 1 });
const number = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 2 });
const stars = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const format = (value, formatter) => value === null ? '—' : formatter.format(value);
const monthLabel = (month) => monthFormat.format(new Date(month + '-01'));
const total = (rows, field) => rows.reduce((sum, row) => sum + row[field], 0);
const divide = (numerator, denominator) => denominator ? numerator / denominator : null;

function groupBy(rows, field) {
  const groups = new Map();
  for (const row of rows) {
    const key = row[field];
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(row);
  }
  return groups;
}

function indicators(rows) {
  const available = total(rows, 'available');
  const sold = total(rows, 'sold');
  const room = total(rows, 'room_cents');
  return {
    revenue: rows.length ? total(rows, 'revenue_cents') / 100 : null,
    occupancy: divide(sold, available),
    adr: divide(room / 100, sold),
    revpar: divide(room / 100, available),
    peerRevpar: divide(total(rows, 'peer_cents') / 100, available),
    rgi: divide(100 * room, total(rows, 'peer_cents')),
    ari: divide(100 * room, total(rows, 'peer_adr_cents_weighted')),
    mpi: divide(1_000_000 * sold, total(rows, 'peer_sold_units'))
  };
}

function ratingsSummary(rows) {
  const count = total(rows, 'count');
  const points = rows.reduce((sum, row) => sum + row.rating * row.count, 0);
  return { count, mean: divide(points, count), low: divide(total(rows.filter((row) => row.rating <= 2), 'count'), count) };
}

const tiers = [...new Set(Object.values(hotels).map((hotel) => hotel.tier))].sort();
const years = [...new Set(performance.map((record) => record.month.slice(0, 4)))].sort();
tiers.forEach((tier) => tierInput.add(new Option(tier, tier)));
Object.entries(hotels).sort(([, a], [, b]) => a.name.localeCompare(b.name, 'pt-BR'))
  .forEach(([id, hotel]) => hotelInput.add(new Option(hotel.name, id)));
years.forEach((year) => yearInput.add(new Option(year, year)));

const charts = {};
const actions = { raise: 'Subir', hold: 'Manter', lower: 'Reduzir' };
const outcomes = [
  { key: 'better', label: 'Melhor', color: '#178470' },
  { key: 'stable', label: 'Estável', color: '#697d99' },
  { key: 'worse', label: 'Pior', color: '#ad5061' }
];
const palette = ['#1867bd', '#178470', '#da831d', '#6954b0', '#287a9a'];

const parity = {
  id: 'peerParity',
  beforeDatasetsDraw(chart) {
    const { ctx, chartArea, scales } = chart;
    const x = scales.x.getPixelForValue(100);
    const y = scales.y.getPixelForValue(100);
    ctx.save();
    ctx.strokeStyle = '#53657c';
    ctx.setLineDash([5, 4]);
    ctx.beginPath();
    ctx.moveTo(x, chartArea.top);
    ctx.lineTo(x, chartArea.bottom);
    ctx.moveTo(chartArea.left, y);
    ctx.lineTo(chartArea.right, y);
    ctx.stroke();
    ctx.restore();
  }
};

function updateChart(id, type, labels, datasets, description, options, plugins = []) {
  const canvas = byId(id);
  canvas.setAttribute('aria-label', description);
  if (charts[id]?.config.type === type) {
    charts[id].data = { labels, datasets };
    charts[id].update('none');
    return;
  }
  charts[id]?.destroy();
  charts[id] = new Chart(canvas, {
    type, data: { labels, datasets }, plugins,
    options: { animation: false, maintainAspectRatio: false, ...options }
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

function renderPerformanceCharts(rows, summaries) {
  const monthly = [...groupBy(rows, 'month')].sort(([a], [b]) => a.localeCompare(b));
  const months = monthly.map(([month]) => monthLabel(month));
  const values = monthly.map(([, group]) => indicators(group));
  const trend = [
    { label: 'Hotéis selecionados', data: values.map((item) => item.revpar), borderColor: palette[0] },
    { label: 'Concorrentes diretos', data: values.map((item) => item.peerRevpar), borderColor: palette[1], borderDash: [5, 4] }
  ];
  const trendDescription = values.map((value, i) =>
    months[i] + ': ' + format(value.revpar, money) + ' nos hotéis, ' + format(value.peerRevpar, money) + ' nos pares'
  ).join('. ');
  updateChart('trend', 'line', months, trend, trendDescription, {
    plugins: {
      legend: { position: 'bottom' },
      tooltip: { callbacks: { label: (item) => item.dataset.label + ': ' + money.format(item.raw) } }
    },
    scales: { y: { beginAtZero: true, ticks: { callback: (value) => money.format(value) } } }
  });

  const points = summaries.filter((item) => item.kpis.ari !== null && item.kpis.mpi !== null);
  const datasets = tiers.map((tier, index) => ({
    label: tier, backgroundColor: palette[index], pointRadius: 5,
    data: points.filter((item) => hotels[item.hotel].tier === tier).map((item) => ({
      x: item.kpis.ari, y: item.kpis.mpi, name: hotels[item.hotel].name
    }))
  })).filter((group) => group.data.length);
  const mapDescription = points.map((item) => hotels[item.hotel].name + ', ARI ' +
    number.format(item.kpis.ari) + ', MPI ' + number.format(item.kpis.mpi)).join('. ');
  updateChart('position', 'scatter', [], datasets, 'ARI e MPI em relação aos pares. ' + mapDescription, {
    plugins: {
      legend: { position: 'bottom' },
      tooltip: { callbacks: { label: ({ raw, dataset }) =>
        raw.name + ' (' + dataset.label + '): ARI ' + number.format(raw.x) + ', MPI ' + number.format(raw.y) } }
    },
    scales: {
      x: { suggestedMin: 97, suggestedMax: 103, title: { display: true, text: 'ARI · índice de diária' } },
      y: { suggestedMin: 97, suggestedMax: 103, title: { display: true, text: 'MPI · índice de ocupação' } }
    }
  }, [parity]);
}

function renderActionChart(rows) {
  const byAction = groupBy(rows, 'action');
  const groups = Object.keys(actions).map((action) => byAction.get(action) ?? []);
  const totals = groups.map((group) => total(group, 'count'));
  const datasets = outcomes.map(({ key, label, color }) => {
    const counts = groups.map((group) => total(group, key));
    return {
      label, counts, totals, backgroundColor: color,
      data: counts.map((count, index) => totals[index] ? 100 * count / totals[index] : null)
    };
  });
  const lines = Object.values(actions).map((label, index) => {
    if (!totals[index]) return label + ': sem decisões.';
    const counts = datasets.map((group) => group.label + ' ' + number.format(group.counts[index]) + ' (' + percent.format(group.data[index] / 100) + ')');
    return label + ' (' + number.format(totals[index]) + '): ' + counts.join(', ') + '.';
  });
  updateChart('actions', 'bar', Object.values(actions), datasets, lines.join(' '), {
    indexAxis: 'y',
    plugins: {
      legend: { position: 'bottom' },
      tooltip: { callbacks: { label: (item) => {
        const count = item.dataset.counts[item.dataIndex];
        return item.dataset.label + ': ' + percent.format(item.raw / 100) +
          ' (' + count + ' de ' + item.dataset.totals[item.dataIndex] + ')';
      } } }
    },
    scales: { x: { stacked: true, min: 0, max: 100, ticks: { callback: (value) => percent.format(value / 100) } },
      y: { stacked: true } }
  });
  replaceList('action-counts', lines);
}

function renderReviewChart(rows) {
  const byScenario = groupBy(rows, 'scenario');
  const byRating = groupBy(rows, 'rating');
  const byCategory = reviewsInput.value === 'scenarios';
  const list = byCategory
    ? [...byScenario].map(([key, group]) => [scenarios[key], total(group, 'count')])
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'pt-BR'))
    : [1, 2, 3, 4, 5].map((rating) => ['Nota ' + rating, total(byRating.get(rating) ?? [], 'count')]);
  const type = byCategory ? 'bar' : 'doughnut';
  const labels = list.map(([label]) => label);
  const datasets = [{ label: 'Avaliações', data: list.map(([, count]) => count),
    backgroundColor: byCategory ? palette[0] : palette }];
  updateChart('ratings', type, labels, datasets, list.map(([label, count]) =>
    label + ': ' + number.format(count)).join('. '), {
    indexAxis: 'y',
    plugins: { legend: { display: !byCategory, position: 'bottom' } },
    ...(byCategory ? { scales: { x: { beginAtZero: true } } } : {})
  });

  const lowByScenario = groupBy(rows.filter((item) => item.rating <= 2), 'scenario');
  const top = [...lowByScenario].map(([key, group]) => [scenarios[key], total(group, 'count')])
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'pt-BR')).slice(0, 3);
  replaceList('review-issues', top.length
    ? top.map(([label, count]) => label + ': ' + number.format(count))
    : ['Sem avaliações com nota 1 ou 2 no recorte.']);
}

function summarize(rows, reviewRows, monthly) {
  const keyOf = (row) => monthly ? row.hotel + '|' + row.month : row.hotel;
  const reviewGroups = groupBy(reviewRows.map((row) => ({ ...row, key: keyOf(row) })), 'key');
  const groups = groupBy(rows.map((row) => ({ ...row, key: keyOf(row) })), 'key');
  return [...groups].map(([key, group]) => ({
    hotel: group[0].hotel, month: group[0].month,
    kpis: indicators(group), rating: ratingsSummary(reviewGroups.get(key) ?? [])
  }));
}

function renderTable(summary, rows, reviewRows) {
  const monthly = tableInput.value === 'monthly';
  const records = monthly ? summarize(rows, reviewRows, true) : [...summary];
  const ordering = {
    recent: (a, b) => b.month.localeCompare(a.month),
    value: (a, b) => b.kpis.revenue - a.kpis.revenue,
    rgi: (a, b) => (a.kpis.rgi ?? Number.MAX_VALUE) - (b.kpis.rgi ?? Number.MAX_VALUE)
  };
  sortInput.querySelector('[value=recent]').disabled = !monthly;
  if (!monthly && sortInput.value === 'recent') sortInput.value = 'rgi';
  records.sort(ordering[sortInput.value]);
  byId('month-column').hidden = !monthly;
  const body = byId('rows');
  body.replaceChildren();
  for (const record of records) {
    const row = body.insertRow();
    const hotel = hotels[record.hotel];
    const kpi = record.kpis;
    const cells = [hotel.name, hotel.tier, format(kpi.revenue, money), format(kpi.occupancy, percent),
      format(kpi.adr, money), format(kpi.revpar, money), format(kpi.rgi, number),
      format(record.rating.mean, stars), format(record.rating.low, percent)];
    if (monthly) cells.unshift(monthLabel(record.month));
    for (const value of cells) row.insertCell().textContent = value;
  }
  if (!records.length) {
    const cell = body.insertRow().insertCell();
    cell.colSpan = monthly ? 10 : 9;
    cell.textContent = payload ? 'Nenhum registro para exibir.' : 'Dados indisponíveis.';
  }
}

function render() {
  const matches = (row) =>
    (!hotelInput.value || row.hotel === hotelInput.value) &&
    (!tierInput.value || hotels[row.hotel].tier === tierInput.value) &&
    (!yearInput.value || row.month.startsWith(yearInput.value));
  const rows = performance.filter(matches);
  const reviewRows = reviews.filter(matches);
  const hasRows = rows.length > 0;
  const kpi = indicators(rows);
  const rating = ratingsSummary(reviewRows);
  byId('revenue').textContent = format(kpi.revenue, money);
  byId('sales').textContent = format(kpi.occupancy, percent);
  byId('average').textContent = format(kpi.adr, money);
  byId('revpar').textContent = format(kpi.revpar, money);
  byId('rgi').textContent = format(kpi.rgi, number);
  byId('review-score').textContent = rating.mean === null ? '—' : stars.format(rating.mean) + ' / 5';
  byId('review-score-note').textContent = rating.count
    ? percent.format(rating.low) + ' das notas são 1 ou 2' : 'Sem avaliações no recorte';

  const notice = byId('notice');
  notice.hidden = hasRows && Boolean(window.Chart);
  if (!payload) {
    notice.textContent = dataset
      ? 'O resumo local é de outra versão. Gere novamente o arquivo dados.js.'
      : 'Os dados do painel não carregaram. Confira se o arquivo dados.js está junto da página.';
  } else {
    notice.textContent = hasRows
      ? 'Os gráficos não carregaram. Confira se a pasta vendor está junto do painel.'
      : 'Nenhum registro encontrado para estes filtros.';
  }
  document.querySelector('.charts').hidden = !window.Chart || !hasRows;
  const summary = summarize(rows, reviewRows, false);
  if (hasRows && window.Chart) {
    renderPerformanceCharts(rows, summary);
    renderActionChart(decisions.filter(matches));
    renderReviewChart(reviewRows);
  }
  renderTable(summary, rows, reviewRows);
}

byId('reset-filters').disabled = !payload;
byId('reset-filters').addEventListener('click', () => {
  for (const input of filters) input.value = '';
  render();
});
for (const input of [...filters, sortInput, tableInput, reviewsInput]) {
  input.disabled = !payload;
  input.addEventListener('change', render);
}
render();
