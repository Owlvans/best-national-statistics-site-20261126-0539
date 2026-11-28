// NusaData views — one renderer per page; all figures come from data.js.
window.NDViews = (function () {
  var D = window.ND, C = window.NDCharts;

  function srcLine(item) { return '<span class="src">' + item.source + ' · ' + item.year + '</span>'; }
  // Sparklines only where the series already exists in data.js — no invented data.
  var cardSeries = {
    'Population': D.populationTrend, 'GDP (current US$)': D.gdpTrend, 'GDP growth': D.growthTrend,
    'Inflation': D.inflationTrend, 'Poverty rate': D.povertyTrend, 'Open unemployment': D.unemploymentTrend
  };
  function card(item) {
    var series = cardSeries[item.label];
    var spark = series ? C.sparkline(series) : '';
    return '<article class="card"><h3>' + item.label + '</h3><p class="big">' + item.value + '</p>' +
      '<p class="note">' + item.note + '</p>' + srcLine(item) + spark + '</article>';
  }
  var annotations = {
    'GDP, current US$ billions': { x: '2020', text: 'COVID-19 dip' },
    'Real GDP growth, % year on year': { x: '2020', text: 'COVID-19 contraction' }
  };
  function chartBlock(series, opts) {
    opts = opts || {};
    if (!opts.annotation && annotations[series.title]) opts.annotation = annotations[series.title];
    return '<section class="panel"><h3>' + series.title + '</h3>' + C.lineChart(series, opts) +
      '<p class="src">Source: ' + series.source + '</p></section>';
  }

  function overviewPage() {
    var cards = D.headline.map(card).join('');
    return '<section class="hero"><p class="kicker">Indonesia · Official figures, plainly presented</p>' +
      '<h2>Indonesia in Numbers</h2>' +
      '<p class="lede">284.4 million people, the world\u2019s fourth-largest population, one economy growing at about 5% a year. Every figure on this site names its source and year.</p></section>' +
      '<section class="grid" aria-label="Headline indicators">' + cards + '</section>' +
      chartBlock(D.populationTrend, { zero: false }) +
      '<section class="panel glance"><h3>At a glance</h3><p>Population <strong>284.4 million</strong> (BPS, 2025) · Urban share <strong>58.6%</strong> (BPS, 2024) · Exports <strong>US$ 264.7 bn</strong> vs imports <strong>US$ 233.7 bn</strong> (BPS, 2024) · Poverty down from <strong>10.14%</strong> (2021) to <strong>8.47%</strong> (2025, BPS).</p>' +
      '<p>Explore the pages above: <a href="#/population">Population</a>, <a href="#/economy">Economy</a>, <a href="#/labour">Labour &amp; welfare</a>, <a href="#/provinces">Provinces</a>.</p></section>';
  }

  function populationPage() {
    return '<h2 class="page-title">Population</h2>' +
      '<p class="lede">Indonesia counted 270.2 million people in the 2020 census and an estimated 284.4 million by mid-2025 (BPS).</p>' +
      chartBlock(D.populationTrend, {}) +
      '<section class="panel"><h3>Age structure, % of population (BPS, 2024)</h3>' + C.barChart(D.ageGroups, {}) +
      '<p class="src">Source: BPS population projections, 2024. Working-age share (15-64) is about 68%.</p></section>' +
      '<section class="panel"><h3>Where people live</h3><p class="big-line">Urban <strong>58.6%</strong> · Rural <strong>41.4%</strong></p>' +
      '<p>More than half of Indonesians have lived in urban areas since about 2011; Java holds roughly 56% of the national population on about 7% of the land area.</p>' +
      '<p class="src">Source: BPS, 2024.</p></section>';
  }

  function economyPage() {
    return '<h2 class="page-title">Economy</h2>' +
      '<p class="lede">GDP of about US$ 1.40 trillion in 2024 (World Bank) makes Indonesia Southeast Asia\u2019s largest economy.</p>' +
      chartBlock(D.gdpTrend, {}) + chartBlock(D.growthTrend, {}) + chartBlock(D.inflationTrend, {}) +
      '<section class="panel"><h3>GDP by sector, % share (BPS, 2024, approx.)</h3>' + C.barChart(D.sectors, { color: '#d9901f' }) +
      '<p class="src">Source: BPS national accounts, 2024.</p></section>' +
      '<section class="panel"><h3>Trade, 2024</h3><p class="big-line">Exports <strong>US$ 264.7 bn</strong> · Imports <strong>US$ 233.7 bn</strong> · Surplus <strong>US$ 31.0 bn</strong></p>' +
      '<p>Coal, palm oil and nickel products lead exports. <span class="src">Source: BPS foreign trade, 2024.</span></p></section>';
  }

  function labourPage() {
    var cards = D.welfare.map(card).join('');
    return '<h2 class="page-title">Labour &amp; Welfare</h2>' +
      '<p class="lede">Unemployment is back below its pandemic peak and poverty is at a record low — both series are official BPS survey results.</p>' +
      chartBlock(D.unemploymentTrend, {}) + chartBlock(D.povertyTrend, {}) +
      '<section class="grid" aria-label="Welfare indicators">' + cards + '</section>';
  }

  function provincesPage(selectedName, sortKey) {
    var rows = D.provinces.slice();
    if (sortKey === 'pop') rows.sort(function (a, b) { return b.pop - a.pop; });
    if (sortKey === 'poverty') rows.sort(function (a, b) { return a.poverty - b.poverty; });
    if (sortKey === 'hdi') rows.sort(function (a, b) { return b.hdi - a.hdi; });
    if (sortKey === 'name') rows.sort(function (a, b) { return a.name < b.name ? -1 : 1; });
    var sel = D.provinces.filter(function (p) { return p.name === selectedName; })[0] || D.provinces[5];
    var options = D.provinces.map(function (p) {
      return '<option value="' + p.name + '"' + (p.name === sel.name ? ' selected' : '') + '>' + p.name + '</option>';
    }).join('');
    var trs = rows.map(function (p) {
      return '<tr' + (p.name === sel.name ? ' class="sel-row"' : '') + '><td>' + p.name + '</td><td>' + p.pop + '</td><td>' + p.poverty + '%</td><td>' + p.hdi + '</td></tr>';
    }).join('');
    return '<h2 class="page-title">Provinces</h2>' +
      '<p class="lede">Pick a province to see its detail, or sort the table. Population in millions (BPS mid-2024 estimates, rounded); poverty % (BPS, March 2024); HDI (BPS, 2024).</p>' +
      '<section class="panel explorer"><div class="controls"><label>Province <select id="province-select">' + options + '</select></label>' +
      '<label>Sort table by <select id="sort-select">' +
      '<option value="pop"' + (sortKey === 'pop' ? ' selected' : '') + '>Population</option>' +
      '<option value="poverty"' + (sortKey === 'poverty' ? ' selected' : '') + '>Poverty (low first)</option>' +
      '<option value="hdi"' + (sortKey === 'hdi' ? ' selected' : '') + '>HDI (high first)</option>' +
      '<option value="name"' + (sortKey === 'name' ? ' selected' : '') + '>Name A-Z</option></select></label></div>' +
      '<div id="province-detail"><h3>' + sel.name + '</h3>' +
      '<p class="big-line">Population <strong>' + sel.pop + ' million</strong> · Poverty <strong>' + sel.poverty + '%</strong> · HDI <strong>' + sel.hdi + '</strong></p>' +
      C.provinceBar(sel) +
      '<p class="src">Source: BPS provincial statistics, 2024 (rounded). National averages: poverty 9.03% (March 2024), HDI 75.02 (2024).</p></div></section>' +
      '<section class="panel"><table class="data-table"><thead><tr><th>Province</th><th>Population (m)</th><th>Poverty %</th><th>HDI</th></tr></thead><tbody>' + trs + '</tbody></table>' +
      '<p class="src">Source: BPS, 2024. Papua row combines the Papua provinces. 16 of 38 provinces shown — the largest plus the highest and lowest HDI.</p></section>';
  }

  function aboutPage() {
    var items = D.sourcesList.map(function (s) {
      return '<article class="card wide"><h3>' + s.name + '</h3><p>' + s.detail + '</p></article>';
    }).join('');
    return '<h2 class="page-title">About &amp; Sources</h2>' +
      '<p class="lede">NusaData is an independent presentation of published Indonesian statistics. It is not affiliated with BPS. Figures are reproduced from the releases below; where a value is rounded it is marked approx.</p>' +
      '<section class="grid">' + items + '</section>' +
      '<section class="panel"><h3>How to read this site</h3><p>Every card and chart names its source and year next to the figure. Survey figures (poverty, unemployment) come from BPS household surveys — Susenas each March and Sakernas each February and August — so they move in steps, not daily. National accounts are revised by BPS each quarter; the annual figures here are the published annual releases.</p></section>';
  }

  return { overviewPage: overviewPage, populationPage: populationPage, economyPage: economyPage, labourPage: labourPage, provincesPage: provincesPage, aboutPage: aboutPage };
})();
