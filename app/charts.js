/* NestEgg charts: hand-built SVG donut, bars and trend line.
   No library, no canvas, no network — just strings of SVG. */

(function () {
  var PALETTE = {
    housing: "#1e4d3b", groceries: "#2e7d4f", utilities: "#e8a13a",
    transport: "#7a5ea3", dining: "#b3402e", kids: "#2f8f8a",
    health: "#8a6d3b", fun: "#d97b29", savings: "#5b8c5a",
  };

  function donut(segments, size) {
    var total = segments.reduce(function (s, seg) { return s + seg.value; }, 0);
    if (!total) return '<p class="muted">No spending yet this month.</p>';
    var cx = size / 2, cy = size / 2, r = size / 2 - 14, inner = r - 26;
    var start = -Math.PI / 2, parts = [], labels = [];
    segments.forEach(function (seg) {
      var frac = seg.value / total;
      var end = start + frac * Math.PI * 2;
      var large = frac > 0.5 ? 1 : 0;
      var x1 = cx + r * Math.cos(start), y1 = cy + r * Math.sin(start);
      var x2 = cx + r * Math.cos(end), y2 = cy + r * Math.sin(end);
      var ix1 = cx + inner * Math.cos(end), iy1 = cy + inner * Math.sin(end);
      var ix2 = cx + inner * Math.cos(start), iy2 = cy + inner * Math.sin(start);
      parts.push(
        '<path d="M ' + x1.toFixed(1) + ' ' + y1.toFixed(1) +
        ' A ' + r + ' ' + r + ' 0 ' + large + ' 1 ' + x2.toFixed(1) + ' ' + y2.toFixed(1) +
        ' L ' + ix1.toFixed(1) + ' ' + iy1.toFixed(1) +
        ' A ' + inner + ' ' + inner + ' 0 ' + large + ' 0 ' + ix2.toFixed(1) + ' ' + iy2.toFixed(1) +
        ' Z" fill="' + (PALETTE[seg.id] || "#999") + '"></path>'
      );
      labels.push(
        '<span class="legend-item"><i style="background:' + (PALETTE[seg.id] || "#999") + '"></i>' +
        seg.label + ' — $' + seg.value.toLocaleString("en-US") + ' (' +
        Math.round(frac * 100) + '%)</span>'
      );
      start = end;
    });
    return '<div class="donut-wrap"><svg width="' + size + '" height="' + size +
      '" viewBox="0 0 ' + size + ' ' + size + '" role="img" aria-label="Spending by category">' +
      parts.join("") +
      '<text x="' + cx + '" y="' + (cy - 4) + '" text-anchor="middle" class="donut-total">$' +
      total.toLocaleString("en-US") + '</text>' +
      '<text x="' + cx + '" y="' + (cy + 18) + '" text-anchor="middle" class="donut-cap">spent in November</text>' +
      '</svg><div class="legend">' + labels.join("") + '</div></div>';
  }

  function bars(rows, maxValue) {
    var max = maxValue || Math.max.apply(null, rows.map(function (r) { return r.value; }));
    if (!max) max = 1;
    return rows.map(function (r) {
      var pct = Math.round((r.value / max) * 100);
      return '<div class="bar-row"><span>' + r.label + '</span><span>$' +
        r.value.toLocaleString("en-US") + '</span></div>' +
        '<div class="bar"><i style="width:' + pct + '%;background:' +
        (PALETTE[r.id] || "#2e7d4f") + '"></i></div>';
    }).join("");
  }

  function trend(points) {
    var w = 640, h = 220, pad = 34;
    var max = Math.max.apply(null, points.map(function (p) { return p.spent; })) * 1.1;
    var step = (w - pad * 2) / (points.length - 1);
    var xy = points.map(function (p, i) {
      return [pad + i * step, h - pad - (p.spent / max) * (h - pad * 2)];
    });
    var line = xy.map(function (p, i) { return (i ? "L " : "M ") + p[0].toFixed(1) + " " + p[1].toFixed(1); }).join(" ");
    var dots = xy.map(function (p, i) {
      return '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="5" fill="#e8a13a" stroke="#fff" stroke-width="2"></circle>' +
        '<text x="' + p[0].toFixed(1) + '" y="' + (p[1] - 12).toFixed(1) + '" text-anchor="middle" class="chart-num">$' +
        points[i].spent.toLocaleString("en-US") + '</text>' +
        '<text x="' + p[0].toFixed(1) + '" y="' + (h - 8) + '" text-anchor="middle" class="chart-cap">' +
        points[i].month + '</text>';
    }).join("");
    return '<svg width="100%" viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="Monthly spending trend">' +
      '<line x1="' + pad + '" y1="' + (h - pad) + '" x2="' + (w - pad) + '" y2="' + (h - pad) + '" stroke="#e3dccb"></line>' +
      '<path d="' + line + '" fill="none" stroke="#1e4d3b" stroke-width="3"></path>' + dots + '</svg>';
  }

  window.NestEgg = window.NestEgg || {};
  window.NestEgg.charts = { donut: donut, bars: bars, trend: trend, palette: PALETTE };
})();
