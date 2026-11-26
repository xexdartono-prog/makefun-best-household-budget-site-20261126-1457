// Small hand-drawn SVG charts: a spending donut and a six-month trend.
// No chart library, no images — just paths computed from the figures.

import { escapeHtml, moneyShort } from './state.js';

function polar(cx, cy, r, angleDeg) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return [cx + r * Math.cos(rad), cy + r * Math.sin(rad)];
}

function arcPath(cx, cy, rOuter, rInner, startDeg, endDeg) {
  const sweep = Math.max(0, Math.min(359.99, endDeg - startDeg));
  const end = startDeg + sweep;
  const large = sweep > 180 ? 1 : 0;
  const [x1, y1] = polar(cx, cy, rOuter, startDeg);
  const [x2, y2] = polar(cx, cy, rOuter, end);
  const [x3, y3] = polar(cx, cy, rInner, end);
  const [x4, y4] = polar(cx, cy, rInner, startDeg);
  return 'M' + x1.toFixed(2) + ' ' + y1.toFixed(2)
    + ' A' + rOuter + ' ' + rOuter + ' 0 ' + large + ' 1 ' + x2.toFixed(2) + ' ' + y2.toFixed(2)
    + ' L' + x3.toFixed(2) + ' ' + y3.toFixed(2)
    + ' A' + rInner + ' ' + rInner + ' 0 ' + large + ' 0 ' + x4.toFixed(2) + ' ' + y4.toFixed(2) + ' Z';
}

export function donutChart(items) {
  const total = items.reduce((acc, i) => acc + i.value, 0);
  if (total <= 0) return '<p class="empty-note">No spending recorded yet for this month.</p>';
  const size = 230;
  const cx = size / 2;
  const cy = size / 2;
  let angle = 0;
  let paths = '';
  for (const item of items) {
    const sweep = (item.value / total) * 360;
    paths += '<path d="' + arcPath(cx, cy, 104, 64, angle, angle + sweep) + '" fill="' + item.color + '"><title>'
      + escapeHtml(item.label) + ': ' + moneyShort(item.value) + '</title></path>';
    angle += sweep;
  }
  const centre = '<text x="' + cx + '" y="' + (cy - 4) + '" text-anchor="middle" font-size="15" fill="#6b7a72">Spent</text>'
    + '<text x="' + cx + '" y="' + (cy + 22) + '" text-anchor="middle" font-size="23" font-weight="700" fill="#0e463a">'
    + moneyShort(total) + '</text>';
  return '<svg viewBox="0 0 ' + size + ' ' + size + '" width="' + size + '" height="' + size + '" role="img" aria-label="Spending by category chart">'
    + paths + centre + '</svg>';
}

const MONTH_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function trendChart(series) {
  const width = 640;
  const height = 290;
  const padL = 46;
  const padR = 10;
  const padT = 18;
  const padB = 34;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;
  const maxVal = Math.max(1000, ...series.map((s) => Math.max(s.income, s.spending, s.saved)));
  const groupW = plotW / series.length;
  const barW = Math.min(26, groupW / 4);
  let svg = '<svg viewBox="0 0 ' + width + ' ' + height + '" width="' + width + '" height="' + height + '" role="img" aria-label="Income, spending and savings by month">';
  for (let i = 0; i <= 4; i += 1) {
    const y = padT + (plotH * i) / 4;
    const val = Math.round(maxVal * (1 - i / 4));
    svg += '<line x1="' + padL + '" y1="' + y + '" x2="' + (width - padR) + '" y2="' + y + '" stroke="#e7ddc9" stroke-width="1"/>'
      + '<text x="' + (padL - 6) + '" y="' + (y + 4) + '" text-anchor="end" font-size="11" fill="#6b7a72">' + moneyShort(val) + '</text>';
  }
  series.forEach((s, idx) => {
    const gx = padL + idx * groupW + groupW / 2;
    const bars = [
      { value: s.income, color: '#145c4d', label: 'Income' },
      { value: s.spending, color: '#c96f4a', label: 'Spending' },
      { value: s.saved, color: '#d9a441', label: 'Saved' },
    ];
    bars.forEach((bar, bi) => {
      const h = (bar.value / maxVal) * plotH;
      const x = gx + (bi - 1) * (barW + 3) - barW / 2;
      const y = padT + plotH - h;
      svg += '<rect x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + barW + '" height="' + h.toFixed(1)
        + '" rx="3" fill="' + bar.color + '"><title>' + bar.label + ': ' + moneyShort(bar.value) + '</title></rect>';
    });
    const monthName = MONTH_SHORT[Number(s.month.slice(5, 7)) - 1] || s.month;
    svg += '<text x="' + gx + '" y="' + (height - 12) + '" text-anchor="middle" font-size="12" fill="#22302b">' + monthName + '</text>';
  });
  svg += '</svg>';
  const legend = '<ul class="legend">'
    + '<li><span class="swatch" style="background:#145c4d"></span>Income</li>'
    + '<li><span class="swatch" style="background:#c96f4a"></span>Spending</li>'
    + '<li><span class="swatch" style="background:#d9a441"></span>Saved</li></ul>';
  return svg + legend;
}
