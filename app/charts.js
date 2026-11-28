// NusaData charts — one chart system for every page: hand-built SVG from
// data.js values, round axis bounds, gridlines at every tick, teal line with
// amber dots, sand area fill. No libraries, no network.
window.NDCharts = (function () {
  var TEAL = '#0b5563', AMBER = '#d9901f', SAND = '#e8dcc3', INK = '#17323a',
      GRID = '#ddd2ba', FAINT = '#5a6a6e';

  // Round an axis: pick a 1/2/5 step so every tick label is a round number.
  function niceScale(dataMin, dataMax) {
    var range = dataMax - dataMin || 1;
    var rawStep = range / 4;
    var mag = Math.pow(10, Math.floor(Math.log10(rawStep)));
    var norm = rawStep / mag;
    var step = (norm >= 5 ? 5 : norm >= 2 ? 2 : 1) * mag;
    var lo = Math.floor(dataMin / step) * step;
    var hi = Math.ceil(dataMax / step) * step;
    if (hi - lo < step * 3) hi = lo + step * 4;
    var ticks = [];
    for (var v = lo; v <= hi + step * 0.001; v += step) ticks.push(Math.round(v * 100) / 100);
    return { lo: lo, hi: hi, ticks: ticks };
  }
  function fmt(v) {
    return (Math.round(v * 10) / 10).toString().replace(/\.0$/, '');
  }

  // opts.annotation: { x: '2020', text: 'COVID-19 dip' } labels one point.
  function lineChart(series, opts) {
    opts = opts || {};
    var w = 640, h = 222, padL = 46, padR = 14, padT = 22, padB = 32;
    var pts = series.points;
    var ys = pts.map(function (p) { return p.y; });
    var scale = niceScale(Math.min.apply(null, ys), Math.max.apply(null, ys));
    function X(i) { return padL + (w - padL - padR) * (pts.length === 1 ? 0.5 : i / (pts.length - 1)); }
    function Y(v) { return padT + (h - padT - padB) * (1 - (v - scale.lo) / (scale.hi - scale.lo)); }
    var path = pts.map(function (p, i) { return (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(p.y).toFixed(1); }).join(' ');
    var area = path + ' L' + X(pts.length - 1).toFixed(1) + ' ' + (h - padB) + ' L' + X(0).toFixed(1) + ' ' + (h - padB) + ' Z';
    var grid = '', labels = '', dots = '', note = '';
    scale.ticks.forEach(function (gv) {
      var gy = Y(gv);
      grid += '<line x1="' + padL + '" y1="' + gy.toFixed(1) + '" x2="' + (w - padR) + '" y2="' + gy.toFixed(1) + '" stroke="' + GRID + '" stroke-width="1"/>' +
        '<text x="' + (padL - 6) + '" y="' + (gy + 4).toFixed(1) + '" text-anchor="end" font-size="11" fill="' + FAINT + '">' + fmt(gv) + '</text>';
    });
    pts.forEach(function (p, i) {
      labels += '<text x="' + X(i).toFixed(1) + '" y="' + (h - 8) + '" text-anchor="middle" font-size="11" fill="' + FAINT + '">' + p.x + '</text>';
      var anchor = i === 0 ? 'start' : (i === pts.length - 1 ? 'end' : 'middle');
      var lx = i === 0 ? X(i) - 2 : (i === pts.length - 1 ? X(i) + 2 : X(i));
      dots += '<circle cx="' + X(i).toFixed(1) + '" cy="' + Y(p.y).toFixed(1) + '" r="4" fill="' + AMBER + '" stroke="#fff" stroke-width="1.5"/>' +
        '<text x="' + lx.toFixed(1) + '" y="' + Math.max(12, Y(p.y) - 10).toFixed(1) + '" text-anchor="' + anchor + '" font-size="11" font-weight="700" fill="' + INK + '">' + p.y + '</text>';
      if (opts.annotation && p.x === opts.annotation.x) {
        var ax = Math.min(X(i) + 10, w - 150);
        note = '<text x="' + ax.toFixed(1) + '" y="' + (Y(p.y) - 24).toFixed(1) + '" font-size="12" font-weight="700" fill="' + AMBER + '">' + opts.annotation.text + '</text>';
      }
    });
    return '<svg viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="' + series.title + '" class="chart">' +
      grid + '<path d="' + area + '" fill="' + SAND + '" opacity="0.55"/>' +
      '<path d="' + path + '" fill="none" stroke="' + TEAL + '" stroke-width="3" stroke-linejoin="round"/>' + dots + note + labels + '</svg>';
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

  // Mini sparkline for stat cards — same teal line + amber end dot system.
  function sparkline(series) {
    var w = 220, h = 38, pts = series.points;
    var ys = pts.map(function (p) { return p.y; });
    var lo = Math.min.apply(null, ys), hi = Math.max.apply(null, ys), span = (hi - lo) || 1;
    var path = pts.map(function (p, i) {
      var x = 3 + (w - 6) * (pts.length === 1 ? 0.5 : i / (pts.length - 1));
      var y = 4 + (h - 10) * (1 - (p.y - lo) / span);
      return (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1);
    }).join(' ');
    var last = pts[pts.length - 1];
    var lx = w - 3, ly = 4 + (h - 10) * (1 - (last.y - lo) / span);
    return '<svg viewBox="0 0 ' + w + ' ' + h + '" class="spark" aria-hidden="true">' +
      '<path d="' + path + '" fill="none" stroke="' + TEAL + '" stroke-width="2" stroke-linejoin="round"/>' +
      '<circle cx="' + lx + '" cy="' + ly.toFixed(1) + '" r="3.5" fill="' + AMBER + '" stroke="#fff" stroke-width="1.2"/></svg>';
  }

  // Province detail: three bars on labelled scales, dashed national-average
  // markers on poverty (9.03) and HDI (75.02) — both already printed on the page.
  function provinceBar(province) {
    var rows = [
      { label: 'Population', value: province.pop, max: 55, unit: ' million', color: TEAL, marker: null },
      { label: 'Poverty', value: province.poverty, max: 20, unit: '%', color: TEAL, marker: { v: 9.03, text: 'National 9.03%' } },
      { label: 'HDI', value: province.hdi, max: 100, unit: '', color: AMBER, marker: { v: 75.02, text: 'National 75.02' } }
    ];
    var w = 600, x0 = 110, x1 = 470, rowH = 46, h = rows.length * rowH + 8;
    var out = '';
    rows.forEach(function (r, i) {
      var y = 6 + i * rowH;
      var bw = Math.max(4, (x1 - x0) * r.value / r.max);
      out += '<text x="0" y="' + (y + 19) + '" font-size="13.5" font-weight="700" fill="' + INK + '">' + r.label + '</text>' +
        '<rect x="' + x0 + '" y="' + y + '" width="' + (x1 - x0) + '" height="22" rx="4" fill="' + SAND + '" opacity="0.6"/>' +
        '<rect x="' + x0 + '" y="' + y + '" width="' + bw.toFixed(1) + '" height="22" rx="4" fill="' + r.color + '"/>' +
        '<text x="' + (x1 + 10) + '" y="' + (y + 16) + '" font-size="14" font-weight="700" fill="' + INK + '">' + r.value + r.unit + '</text>' +
        '<text x="' + x0 + '" y="' + (y + 38) + '" font-size="10.5" fill="' + FAINT + '">0</text>' +
        '<text x="' + x1 + '" y="' + (y + 38) + '" text-anchor="end" font-size="10.5" fill="' + FAINT + '">' + r.max + r.unit + '</text>';
      if (r.marker) {
        var mx = x0 + (x1 - x0) * r.marker.v / r.max;
        out += '<line x1="' + mx.toFixed(1) + '" y1="' + (y - 3) + '" x2="' + mx.toFixed(1) + '" y2="' + (y + 25) + '" stroke="' + INK + '" stroke-width="1.6" stroke-dasharray="4 3"/>' +
          '<text x="' + (mx + 5).toFixed(1) + '" y="' + (y + 38) + '" font-size="10.5" font-weight="700" fill="' + INK + '">' + r.marker.text + '</text>';
      }
    });
    return '<svg viewBox="0 0 ' + w + ' ' + h + '" role="img" class="chart">' + out + '</svg>';
  }

  return { lineChart: lineChart, barChart: barChart, sparkline: sparkline, provinceBar: provinceBar };
})();
