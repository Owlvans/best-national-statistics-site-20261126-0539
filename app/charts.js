// NusaData charts — hand-built SVG charts generated from data.js values.
// No libraries, no network: every chart is inline SVG produced here.
window.NDCharts = (function () {
  var TEAL = '#0b5563', AMBER = '#d9901f', SAND = '#e8dcc3', INK = '#17323a';

  function lineChart(series, opts) {
    var w = 640, h = 260, padL = 52, padR = 14, padT = 16, padB = 34;
    var pts = series.points;
    var min = Math.min.apply(null, pts.map(function (p) { return p.y; }));
    var max = Math.max.apply(null, pts.map(function (p) { return p.y; }));
    if (opts && opts.zero && min > 0) min = 0;
    var span = (max - min) || 1; min -= span * 0.12; max += span * 0.12; span = max - min;
    function X(i) { return padL + (w - padL - padR) * (pts.length === 1 ? 0.5 : i / (pts.length - 1)); }
    function Y(v) { return padT + (h - padT - padB) * (1 - (v - min) / span); }
    var path = pts.map(function (p, i) { return (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(p.y).toFixed(1); }).join(' ');
    var area = path + ' L' + X(pts.length - 1).toFixed(1) + ' ' + (h - padB) + ' L' + X(0).toFixed(1) + ' ' + (h - padB) + ' Z';
    var grid = '', labels = '', dots = '';
    for (var g = 0; g <= 3; g++) {
      var gv = min + span * g / 3, gy = Y(gv);
      grid += '<line x1="' + padL + '" y1="' + gy.toFixed(1) + '" x2="' + (w - padR) + '" y2="' + gy.toFixed(1) + '" stroke="#d8cfb8" stroke-width="1"/>' +
        '<text x="' + (padL - 6) + '" y="' + (gy + 4).toFixed(1) + '" text-anchor="end" font-size="11" fill="#5a6a6e">' + gv.toFixed(Math.abs(span) < 12 ? 1 : 0) + '</text>';
    }
    pts.forEach(function (p, i) {
      labels += '<text x="' + X(i).toFixed(1) + '" y="' + (h - 8) + '" text-anchor="middle" font-size="11" fill="#5a6a6e">' + p.x + '</text>';
      dots += '<circle cx="' + X(i).toFixed(1) + '" cy="' + Y(p.y).toFixed(1) + '" r="4" fill="' + AMBER + '" stroke="#fff" stroke-width="1.5"/>' +
        '<text x="' + X(i).toFixed(1) + '" y="' + (Y(p.y) - 10).toFixed(1) + '" text-anchor="middle" font-size="11" font-weight="700" fill="' + INK + '">' + p.y + '</text>';
    });
    return '<svg viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="' + series.title + '" class="chart">' +
      grid + '<path d="' + area + '" fill="' + SAND + '" opacity="0.55"/>' +
      '<path d="' + path + '" fill="none" stroke="' + TEAL + '" stroke-width="3" stroke-linejoin="round"/>' + dots + labels + '</svg>';
  }

  function barChart(items, opts) {
    var w = 640, rowH = 34, h = items.length * rowH + 14;
    var max = Math.max.apply(null, items.map(function (i) { return i.pct !== undefined ? i.pct : i.value; }));
    var rows = '';
    items.forEach(function (it, i) {
      var v = it.pct !== undefined ? it.pct : it.value;
      var y = 8 + i * rowH, bw = Math.max(4, (w - 250) * v / max);
      rows += '<text x="0" y="' + (y + 17) + '" font-size="13" fill="' + INK + '">' + it.label + '</text>' +
        '<rect x="205" y="' + y + '" width="' + bw.toFixed(1) + '" height="20" rx="4" fill="' + (opts && opts.color ? opts.color : TEAL) + '"/>' +
        '<text x="' + (212 + bw).toFixed(1) + '" y="' + (y + 15) + '" font-size="13" font-weight="700" fill="' + INK + '">' + v + (opts && opts.unit ? opts.unit : '%') + '</text>';
    });
    return '<svg viewBox="0 0 ' + w + ' ' + h + '" role="img" class="chart">' + rows + '</svg>';
  }

  function provinceBar(province) {
    var items = [
      { label: 'Poverty %', value: province.poverty },
      { label: 'HDI (0-100, /5 shown)', value: Math.round(province.hdi / 5 * 10) / 10 }
    ];
    var w = 560, h = 120;
    var rows = '';
    items.forEach(function (it, i) {
      var y = 12 + i * 52, bw = Math.max(4, (w - 230) * it.value / 20);
      rows += '<text x="0" y="' + (y + 18) + '" font-size="13" fill="' + INK + '">' + it.label + '</text>' +
        '<rect x="185" y="' + y + '" width="' + bw.toFixed(1) + '" height="22" rx="4" fill="' + (i ? AMBER : TEAL) + '"/>' +
        '<text x="' + (192 + bw).toFixed(1) + '" y="' + (y + 16) + '" font-size="13" font-weight="700" fill="' + INK + '">' + (i ? province.hdi : province.poverty) + '</text>';
    });
    return '<svg viewBox="0 0 ' + w + ' ' + h + '" role="img" class="chart">' + rows + '</svg>';
  }

  return { lineChart: lineChart, barChart: barChart, provinceBar: provinceBar };
})();
