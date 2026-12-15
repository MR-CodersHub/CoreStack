/* ==========================================================================
   CORESTACK — PURE ES6 CANVAS TELEMETRY CHARTS (SIMULATED METRICS)
   ========================================================================== */

export function getThemeColors() {
  const isLight = document.documentElement.getAttribute('data-theme') === 'light';
  return {
    text: isLight ? '#334155' : '#94a3b8',
    grid: isLight ? 'rgba(15, 23, 42, 0.1)' : 'rgba(148, 163, 184, 0.1)',
    cyan: isLight ? '#0369a1' : '#00f0ff',
    violet: isLight ? '#6d28d9' : '#8b5cf6',
    cyanFill: isLight ? 'rgba(2, 132, 199, 0.2)' : 'rgba(0, 240, 255, 0.25)',
    violetFill: isLight ? 'rgba(109, 40, 217, 0.16)' : 'rgba(139, 92, 246, 0.18)',
    emerald: isLight ? '#047857' : '#10b981',
    amber: isLight ? '#92400e' : '#f59e0b'
  };
}

function transparentFill(fill) {
  return fill.replace(/,\s*[\d.]+\)$/, ', 0)');
}

export function drawLineChart(canvas, datasets, labels) {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = canvas.clientWidth || 500;
  const h = canvas.clientHeight || 240;
  canvas.width = w * dpr;
  canvas.height = h * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const c = getThemeColors();
  const pad = { top: 18, right: 16, bottom: 28, left: 42 };
  const plotW = w - pad.left - pad.right;
  const plotH = h - pad.top - pad.bottom;

  ctx.clearRect(0, 0, w, h);

  // Grid & Y labels (0 - 100)
  ctx.font = '500 11px "JetBrains Mono", monospace';
  ctx.fillStyle = c.text;
  ctx.strokeStyle = c.grid;
  ctx.lineWidth = 1;

  for (let i = 0; i <= 4; i++) {
    const val = i * 25;
    const y = pad.top + plotH - (val / 100) * plotH;
    ctx.beginPath();
    ctx.moveTo(pad.left, y);
    ctx.lineTo(w - pad.right, y);
    ctx.stroke();
    ctx.fillText(`${val}%`, 4, y + 4);
  }

  // X Labels
  labels.forEach((lbl, idx) => {
    if (idx % Math.ceil(labels.length / 6) !== 0 && idx !== labels.length - 1) return;
    const x = pad.left + (idx / Math.max(1, labels.length - 1)) * plotW;
    ctx.fillText(lbl, x - 14, h - 8);
  });

  // Series curves
  datasets.forEach((ds) => {
    const pts = ds.data.map((v, idx) => ({
      x: pad.left + (idx / Math.max(1, ds.data.length - 1)) * plotW,
      y: pad.top + plotH - (Math.min(100, Math.max(0, v)) / 100) * plotH
    }));

    const grad = ctx.createLinearGradient(0, pad.top, 0, pad.top + plotH);
    grad.addColorStop(0, ds.fill || c.cyanFill);
    grad.addColorStop(1, transparentFill(c.cyanFill));

    ctx.beginPath();
    pts.forEach((p, idx) => {
      if (idx === 0) ctx.moveTo(p.x, p.y);
      else {
        const prev = pts[idx - 1];
        const mx = (prev.x + p.x) / 2;
        ctx.bezierCurveTo(mx, prev.y, mx, p.y, p.x, p.y);
      }
    });
    ctx.strokeStyle = ds.color || c.cyan;
    ctx.lineWidth = 2.4;
    ctx.stroke();

    ctx.lineTo(pts[pts.length - 1].x, pad.top + plotH);
    ctx.lineTo(pts[0].x, pad.top + plotH);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();
  });
}

export function drawBarChart(canvas, items) {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = canvas.clientWidth || 500;
  const h = canvas.clientHeight || 240;
  canvas.width = w * dpr;
  canvas.height = h * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const c = getThemeColors();
  const pad = { top: 20, right: 16, bottom: 32, left: 38 };
  const plotW = w - pad.left - pad.right;
  const plotH = h - pad.top - pad.bottom;

  ctx.clearRect(0, 0, w, h);
  ctx.font = '500 11px "JetBrains Mono", monospace';
  const maxVal = Math.max(100, ...items.map((d) => d.value));

  for (let i = 0; i <= 4; i++) {
    const y = pad.top + (plotH * i) / 4;
    ctx.strokeStyle = c.grid;
    ctx.beginPath();
    ctx.moveTo(pad.left, y);
    ctx.lineTo(w - pad.right, y);
    ctx.stroke();
  }

  const slotW = plotW / Math.max(1, items.length);
  const barW = Math.min(44, slotW * 0.54);

  items.forEach((item, idx) => {
    const barH = (item.value / maxVal) * plotH;
    const x = pad.left + slotW * idx + (slotW - barW) / 2;
    const y = pad.top + plotH - barH;

    const grad = ctx.createLinearGradient(x, y, x, y + barH);
    grad.addColorStop(0, item.color || c.cyan);
    grad.addColorStop(1, c.violet);

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.roundRect(x, y, barW, barH, [6, 6, 0, 0]);
    ctx.fill();

    ctx.fillStyle = c.text;
    ctx.textAlign = 'center';
    ctx.fillText(item.label, x + barW / 2, h - 10);
    ctx.fillText(`${item.value}${item.unit || ''}`, x + barW / 2, y - 6);
  });
}
