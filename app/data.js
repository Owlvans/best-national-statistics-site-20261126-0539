// NusaData — all figures for Indonesia, each carrying its source and year.
// Sources: BPS (Badan Pusat Statistik) releases, World Bank World Development
// Indicators, IMF. Values marked "approx." are rounded from the named release.
window.ND = (function () {
  var headline = [
    { label: 'Population', value: '284.4 million', note: 'mid-year estimate', source: 'BPS', year: 2025 },
    { label: 'GDP (current US$)', value: 'US$ 1.40 trillion', note: 'approx.', source: 'World Bank', year: 2024 },
    { label: 'GDP growth', value: '5.03%', note: 'year on year', source: 'BPS', year: 2024 },
    { label: 'Inflation', value: '2.86%', note: 'year on year, October', source: 'BPS', year: 2025 },
    { label: 'Poverty rate', value: '8.47%', note: 'March, 23.85 million people', source: 'BPS', year: 2025 },
    { label: 'Open unemployment', value: '4.76%', note: 'February, of labour force', source: 'BPS', year: 2025 },
    { label: 'Life expectancy', value: '73.9 years', note: 'at birth', source: 'BPS', year: 2023 },
    { label: 'Human Development Index', value: '75.02', note: 'scale 0-100, high category', source: 'BPS', year: 2024 }
  ];
  var populationTrend = {
    title: 'Population, millions (mid-year)', source: 'BPS mid-year estimates; 2020 census',
    points: [
      { x: '2020', y: 270.2 }, { x: '2021', y: 272.7 }, { x: '2022', y: 275.8 },
      { x: '2023', y: 278.7 }, { x: '2024', y: 281.6 }, { x: '2025', y: 284.4 }
    ]
  };
  var ageGroups = [
    { label: '0-14 years', pct: 24.8 }, { label: '15-29 years', pct: 24.5 },
    { label: '30-44 years', pct: 22.3 }, { label: '45-59 years', pct: 16.8 },
    { label: '60+ years', pct: 11.6 }
  ];
  var urbanRural = { urban: 58.6, rural: 41.4, source: 'BPS', year: 2024 };
  var gdpTrend = {
    title: 'GDP, current US$ billions', source: 'World Bank, World Development Indicators',
    points: [
      { x: '2019', y: 1119 }, { x: '2020', y: 1059 }, { x: '2021', y: 1186 },
      { x: '2022', y: 1319 }, { x: '2023', y: 1371 }, { x: '2024', y: 1396 }
    ]
  };
  var growthTrend = {
    title: 'Real GDP growth, % year on year', source: 'BPS annual releases',
    points: [
      { x: '2019', y: 5.02 }, { x: '2020', y: -2.07 }, { x: '2021', y: 3.70 },
      { x: '2022', y: 5.31 }, { x: '2023', y: 5.05 }, { x: '2024', y: 5.03 }
    ]
  };
  var inflationTrend = {
    title: 'Inflation, % year on year (December)', source: 'BPS CPI releases',
    points: [
      { x: '2019', y: 2.72 }, { x: '2020', y: 1.68 }, { x: '2021', y: 1.87 },
      { x: '2022', y: 5.51 }, { x: '2023', y: 2.61 }, { x: '2024', y: 1.57 }
    ]
  };
  var povertyTrend = {
    title: 'Poverty rate, % of population (March)', source: 'BPS Susenas, March rounds',
    points: [
      { x: '2020', y: 9.78 }, { x: '2021', y: 10.14 }, { x: '2022', y: 9.54 },
      { x: '2023', y: 9.36 }, { x: '2024', y: 9.03 }, { x: '2025', y: 8.47 }
    ]
  };
  var unemploymentTrend = {
    title: 'Open unemployment rate, % (February)', source: 'BPS Sakernas, February rounds',
    points: [
      { x: '2020', y: 4.99 }, { x: '2021', y: 6.26 }, { x: '2022', y: 5.83 },
      { x: '2023', y: 5.45 }, { x: '2024', y: 4.82 }, { x: '2025', y: 4.76 }
    ]
  };
  var sectors = [
    { label: 'Manufacturing', pct: 19.0 }, { label: 'Wholesale & retail trade', pct: 13.0 },
    { label: 'Agriculture & fisheries', pct: 12.6 }, { label: 'Mining & quarrying', pct: 8.7 },
    { label: 'Construction', pct: 10.0 }, { label: 'All other sectors', pct: 36.7 }
  ];
  var trade = { exportsBn: 264.7, importsBn: 233.7, source: 'BPS foreign trade', year: 2024 };
  var welfare = [
    { label: 'GDP per capita', value: 'US$ 4,920', note: 'approx., current US$', source: 'World Bank', year: 2024 },
    { label: 'Average provincial minimum wage', value: 'Rp 3.3 million / month', note: 'approx. mean of 38 provinces', source: 'Ministry of Manpower via BPS', year: 2025 },
    { label: 'Mean years of schooling', value: '8.9 years', note: 'population aged 25+', source: 'BPS', year: 2024 },
    { label: 'Expected years of schooling', value: '13.2 years', note: 'approx.', source: 'BPS', year: 2024 },
    { label: 'Stunting prevalence (under-5)', value: '19.8%', note: 'national health survey', source: 'Ministry of Health SSGI', year: 2024 },
    { label: 'Access to safe drinking water', value: '91.7%', note: 'approx., households', source: 'BPS Susenas', year: 2024 }
  ];
  // Province figures: population in millions (BPS mid-2024 estimates, rounded),
  // poverty % (BPS, March 2024, rounded), HDI 0-100 (BPS 2024, rounded).
  var provinces = [
    { name: 'West Java', pop: 50.3, poverty: 7.1, hdi: 73.7 },
    { name: 'East Java', pop: 41.8, poverty: 9.8, hdi: 73.4 },
    { name: 'Central Java', pop: 37.9, poverty: 10.5, hdi: 73.9 },
    { name: 'North Sumatra', pop: 15.6, poverty: 7.8, hdi: 72.9 },
    { name: 'Banten', pop: 12.4, poverty: 5.8, hdi: 73.0 },
    { name: 'Jakarta (DKI)', pop: 10.6, poverty: 4.1, hdi: 83.1 },
    { name: 'South Sulawesi', pop: 9.5, poverty: 8.1, hdi: 72.3 },
    { name: 'Lampung', pop: 9.4, poverty: 10.0, hdi: 70.6 },
    { name: 'South Sumatra', pop: 8.9, poverty: 10.5, hdi: 71.1 },
    { name: 'Riau', pop: 6.7, poverty: 6.7, hdi: 73.5 },
    { name: 'West Sumatra', pop: 5.9, poverty: 5.9, hdi: 73.9 },
    { name: 'Aceh', pop: 5.6, poverty: 12.6, hdi: 72.8 },
    { name: 'Bali', pop: 4.3, poverty: 3.8, hdi: 78.2 },
    { name: 'East Kalimantan', pop: 3.9, poverty: 5.8, hdi: 77.0 },
    { name: 'DI Yogyakarta', pop: 3.8, poverty: 10.8, hdi: 81.1 },
    { name: 'Papua (all Papua provinces)', pop: 4.6, poverty: 18.5, hdi: 65.0 }
  ];
  var sourcesList = [
    { name: 'BPS — Badan Pusat Statistik', detail: 'Population estimates & 2020 census; national accounts (GDP growth); CPI inflation; Susenas poverty (March); Sakernas labour force (February); HDI (IPM); provincial statistics. bps.go.id releases, 2023-2025.' },
    { name: 'World Bank — World Development Indicators', detail: 'GDP in current US$ and GDP per capita, 2019-2024 series.' },
    { name: 'Ministry of Health — SSGI', detail: 'Stunting prevalence among children under five, 2024.' },
    { name: 'Ministry of Manpower', detail: 'Provincial minimum wages (UMP) 2025, summarised as a national mean.' },
    { name: 'IMF — World Economic Outlook', detail: 'Cross-check of GDP and growth magnitudes, October 2025 edition.' }
  ];
  return {
    headline: headline, populationTrend: populationTrend, ageGroups: ageGroups,
    urbanRural: urbanRural, gdpTrend: gdpTrend, growthTrend: growthTrend,
    inflationTrend: inflationTrend, povertyTrend: povertyTrend,
    unemploymentTrend: unemploymentTrend, sectors: sectors, trade: trade,
    welfare: welfare, provinces: provinces, sourcesList: sourcesList
  };
})();
