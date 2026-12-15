/* ==========================================================================
   CORESTACK — 3D CANVAS ENGINE (FIBER GRID, TOPOLOGY MAP, PACKET TRACER)
   Pure Vanilla ES6 Canvas 2D — Zero External Libraries
   ========================================================================== */

function getCanvasPalette() {
  const isLight = document.documentElement.getAttribute('data-theme') === 'light';
  return isLight ? {
    grid: 'rgba(15, 23, 42, 0.1)',
    link: 'rgba(2, 132, 199, 0.6)',
    linkIdle: 'rgba(109, 40, 217, 0.32)',
    packet: '#0369a1',
    packetIdle: '#6d28d9',
    halo: 'rgba(2, 132, 199, 0.18)',
    haloIdle: 'rgba(109, 40, 217, 0.12)',
    node: '#0369a1',
    nodeIdle: '#475569',
    label: '#0369a1',
    labelIdle: '#334155',
    fiber: 'rgba(2, 132, 199, 0.5)',
    broken: '#b91c1c',
    probe: '#0369a1',
    labelBroken: '#b91c1c',
    hueCyan: '2, 132, 199',
    hueViolet: '109, 40, 217'
  } : {
    grid: 'rgba(148, 163, 184, 0.08)',
    link: 'rgba(0, 240, 255, 0.55)',
    linkIdle: 'rgba(139, 92, 246, 0.28)',
    packet: '#00f0ff',
    packetIdle: '#a78bfa',
    halo: 'rgba(0, 240, 255, 0.2)',
    haloIdle: 'rgba(139, 92, 246, 0.15)',
    node: '#00f0ff',
    nodeIdle: '#e2e8f0',
    label: '#00f0ff',
    labelIdle: '#94a3b8',
    fiber: 'rgba(0, 240, 255, 0.35)',
    broken: '#ef4444',
    probe: '#00f0ff',
    labelBroken: '#fca5a5',
    hueCyan: '0, 240, 255',
    hueViolet: '139, 92, 246'
  };
}

export function initHeroCorridorCanvas(canvasId) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const corridorWorld = document.getElementById('corridorWorld');

  let w = 0, h = 0, dpr = 1;
  const resize = () => {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  window.addEventListener('resize', resize);

  // 3D Fiber-Optic Photon Streams rushing toward/from the horizon portal
  const count = window.innerWidth < 768 ? 42 : 95;
  const packets = Array.from({ length: count }, (_, i) => ({
    angle: (i / count) * Math.PI * 2 + Math.random() * 0.4,
    z: Math.random() * 1.0 + 0.05,
    speed: 0.0025 + Math.random() * 0.0045,
    violet: Math.random() <= 0.35,
    size: 1.5 + Math.random() * 2.2
  }));

  let mouseX = 0, mouseY = 0;
  if (!reduced && window.innerWidth >= 768) {
    window.addEventListener('pointermove', (e) => {
      mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
      mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
      if (corridorWorld) {
        corridorWorld.style.setProperty('--cam-ry', `${(mouseX * 4.5).toFixed(2)}deg`);
        corridorWorld.style.setProperty('--cam-rx', `${(1.5 - mouseY * 3.0).toFixed(2)}deg`);
      }
    }, { passive: true });
  }

  let rafId = 0;
  const draw = () => {
    ctx.clearRect(0, 0, w, h);
    const cx = w * 0.5 + mouseX * 18;
    const cy = h * 0.46 + mouseY * 14;
    const pal = getCanvasPalette();

    packets.forEach((p) => {
      const hue = p.violet ? pal.hueViolet : pal.hueCyan;
      if (!reduced) {
        p.z -= p.speed;
        if (p.z <= 0.02) {
          p.z = 1.0;
          p.angle = Math.random() * Math.PI * 2;
        }
      }
      const scale = 1 / p.z;
      const spread = Math.min(w, h) * 0.24 * scale;
      const px = cx + Math.cos(p.angle) * spread;
      const py = cy + Math.sin(p.angle) * spread * 0.72;
      const prevScale = 1 / (p.z + 0.03);
      const prevSpread = Math.min(w, h) * 0.24 * prevScale;
      const ox = cx + Math.cos(p.angle) * prevSpread;
      const oy = cy + Math.sin(p.angle) * prevSpread * 0.72;

      const alpha = Math.min(0.85, (1 - p.z) * 1.15);
      ctx.strokeStyle = `rgba(${hue}, ${alpha})`;
      ctx.lineWidth = Math.max(1, p.size * (1 - p.z * 0.6));
      ctx.beginPath();
      ctx.moveTo(ox, oy);
      ctx.lineTo(px, py);
      ctx.stroke();

      ctx.fillStyle = `rgba(${hue}, ${Math.min(1, alpha + 0.2)})`;
      ctx.beginPath();
      ctx.arc(px, py, p.size * (1.2 - p.z * 0.5), 0, Math.PI * 2);
      ctx.fill();
    });

    if (!reduced) rafId = requestAnimationFrame(draw);
  };
  draw();
  if (reduced) window.addEventListener('corestack:theme', draw);
  return () => {
    cancelAnimationFrame(rafId);
    if (reduced) window.removeEventListener('corestack:theme', draw);
  };
}

export function initTopologyCanvas(canvasId, onSelectNode) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const nodes = [
    { id: 'US-EAST-VA1', label: 'Ashburn VA1', x: 0.22, y: 0.44, latency: '0.8 ms', pue: '1.14', capacity: '180 MW', peers: 420 },
    { id: 'EU-WEST-FRA2', label: 'Frankfurt FRA2', x: 0.49, y: 0.36, latency: '1.1 ms', pue: '1.16', capacity: '140 MW', peers: 390 },
    { id: 'UK-LON4', label: 'London LON4', x: 0.42, y: 0.30, latency: '0.9 ms', pue: '1.18', capacity: '95 MW', peers: 310 },
    { id: 'AP-SOUTH-SIN3', label: 'Singapore SIN3', x: 0.73, y: 0.63, latency: '1.4 ms', pue: '1.21', capacity: '120 MW', peers: 280 },
    { id: 'JP-EAST-TYO1', label: 'Tokyo TYO1', x: 0.84, y: 0.40, latency: '1.2 ms', pue: '1.15', capacity: '110 MW', peers: 265 },
    { id: 'US-WEST-SJC2', label: 'Silicon SJC2', x: 0.14, y: 0.48, latency: '0.7 ms', pue: '1.13', capacity: '150 MW', peers: 340 }
  ];

  const links = [
    [0, 1], [0, 2], [0, 5], [1, 2], [1, 3], [2, 3], [3, 4], [4, 5], [1, 4]
  ];

  let activeIdx = 0;
  let t = 0;

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = canvas.clientWidth * dpr;
    canvas.height = canvas.clientHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  window.addEventListener('resize', resize);

  canvas.addEventListener('click', (e) => {
    const r = canvas.getBoundingClientRect();
    const cx = e.clientX - r.left;
    const cy = e.clientY - r.top;
    nodes.forEach((n, idx) => {
      const nx = n.x * r.width;
      const ny = n.y * r.height;
      if (Math.hypot(cx - nx, cy - ny) < 28) {
        activeIdx = idx;
        if (onSelectNode) onSelectNode(n);
      }
    });
  });

  if (onSelectNode) onSelectNode(nodes[0]);

  const draw = () => {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    ctx.clearRect(0, 0, w, h);
    const pal = getCanvasPalette();

    // Subtle latitude/longitude arc grid
    ctx.strokeStyle = pal.grid;
    ctx.lineWidth = 1;
    for (let gx = 0; gx < w; gx += 48) {
      ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, h); ctx.stroke();
    }
    for (let gy = 0; gy < h; gy += 48) {
      ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(w, gy); ctx.stroke();
    }

    // Subsea & terrestrial DWDM fiber links
    links.forEach(([a, b], idx) => {
      const na = nodes[a], nb = nodes[b];
      const ax = na.x * w, ay = na.y * h;
      const bx = nb.x * w, by = nb.y * h;
      const mx = (ax + bx) / 2;
      const my = (ay + by) / 2 - 28;

      const highlighted = a === activeIdx || b === activeIdx;
      ctx.strokeStyle = highlighted ? pal.link : pal.linkIdle;
      ctx.lineWidth = highlighted ? 2 : 1.2;
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.quadraticCurveTo(mx, my, bx, by);
      ctx.stroke();

      // Animated optical packet dot along Bezier
      const prog = ((t * 0.4 + idx * 0.17) % 1);
      const px = (1 - prog) * (1 - prog) * ax + 2 * (1 - prog) * prog * mx + prog * prog * bx;
      const py = (1 - prog) * (1 - prog) * ay + 2 * (1 - prog) * prog * my + prog * prog * by;
      ctx.fillStyle = highlighted ? pal.packet : pal.packetIdle;
      ctx.beginPath();
      ctx.arc(px, py, highlighted ? 3.5 : 2.3, 0, Math.PI * 2);
      ctx.fill();
    });

    // Nodes
    nodes.forEach((n, idx) => {
      const nx = n.x * w;
      const ny = n.y * h;
      const isAct = idx === activeIdx;

      ctx.beginPath();
      ctx.arc(nx, ny, isAct ? 18 : 11, 0, Math.PI * 2);
      ctx.fillStyle = isAct ? pal.halo : pal.haloIdle;
      ctx.fill();

      ctx.beginPath();
      ctx.arc(nx, ny, isAct ? 6.5 : 4.5, 0, Math.PI * 2);
      ctx.fillStyle = isAct ? pal.node : pal.nodeIdle;
      ctx.fill();

      ctx.font = '600 11px "JetBrains Mono", monospace';
      ctx.fillStyle = isAct ? pal.label : pal.labelIdle;
      ctx.fillText(n.id, nx + 12, ny + 4);
    });

    if (!reduced) {
      t += 0.016;
      requestAnimationFrame(draw);
    }
  };
  draw();
  if (reduced) window.addEventListener('corestack:theme', draw);
}

export function initDiagnosticTraceCanvas(canvasId, triggerBtnId, outputElId) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let pulseX = 0;
  let running = true;

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = canvas.clientWidth * dpr;
    canvas.height = canvas.clientHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  window.addEventListener('resize', resize);

  const hops = ['EDGE-GW', 'SPINE-01', 'OPTICAL-SW', 'TARGET-NODE (404)'];
  const draw = () => {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    ctx.clearRect(0, 0, w, h);
    const pal = getCanvasPalette();
    const cy = h * 0.5;
    const margin = 52;
    const step = (w - margin * 2) / (hops.length - 1);

    // Line
    ctx.strokeStyle = pal.fiber;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(margin, cy);
    ctx.lineTo(margin + step * 2, cy);
    ctx.stroke();

    // Dashed broken final segment
    ctx.setLineDash([6, 6]);
    ctx.strokeStyle = pal.broken;
    ctx.beginPath();
    ctx.moveTo(margin + step * 2, cy);
    ctx.lineTo(margin + step * 3, cy);
    ctx.stroke();
    ctx.setLineDash([]);

    // Moving probe
    if (running) pulseX = (pulseX + 0.008) % 0.68;
    const px = margin + (w - margin * 2) * pulseX;
    ctx.fillStyle = pal.probe;
    ctx.beginPath();
    ctx.arc(px, cy, 5, 0, Math.PI * 2);
    ctx.fill();

    hops.forEach((label, i) => {
      const hx = margin + step * i;
      const broken = i === hops.length - 1;
      ctx.fillStyle = broken ? pal.broken : pal.probe;
      ctx.beginPath();
      ctx.arc(hx, cy, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.font = '600 11px "JetBrains Mono", monospace';
      ctx.fillStyle = broken ? pal.labelBroken : pal.labelIdle;
      ctx.textAlign = 'center';
      ctx.fillText(label, hx, cy + 28);
    });
    requestAnimationFrame(draw);
  };
  draw();

  const btn = document.getElementById(triggerBtnId);
  const out = document.getElementById(outputElId);
  if (btn && out) {
    btn.addEventListener('click', () => {
      pulseX = 0;
      out.textContent = '[SIMULATED TRACE] Hop 1 EDGE-GW 0.4ms -> Hop 2 SPINE-01 0.9ms -> Hop 3 OPTICAL-SW 1.2ms -> Hop 4 UNREACHABLE (HTTP 404 Route Missing)';
    });
  }
}
