/* ==========================================================================
   CORESTACK — PAGE-SPECIFIC INTERACTIVE CONTROLLERS
   ========================================================================== */

import { showToast, escapeHtml } from './core.js';
import { initHeroCorridorCanvas, initTopologyCanvas, initDiagnosticTraceCanvas } from './3d-scenes.js';
import { drawLineChart, drawBarChart, getThemeColors } from './charts.js';
import { Store } from './store.js';

function initTabs() {
  document.querySelectorAll('[data-tab-group]').forEach((group) => {
    const buttons = group.querySelectorAll('[data-tab-target]');
    const panels = group.querySelectorAll('[data-tab-panel]');
    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.dataset.tabTarget;
        buttons.forEach((b) => b.classList.toggle('active', b === btn));
        panels.forEach((p) => p.classList.toggle('active', p.dataset.tabPanel === target));
      });
    });
  });
}

/* HOME PAGE */
function initHomePage() {
  initHeroCorridorCanvas('heroCorridorCanvas');

  // S3: Solutions Showcase Switcher
  const stageBtns = document.querySelectorAll('[data-stage-id]');
  const stageTitle = document.getElementById('stageTitle');
  const stageDesc = document.getElementById('stageDesc');
  const stageSpecs = document.getElementById('stageSpecs');
  const stageImg = document.getElementById('stageImg');

  const stageData = {
    colocation: {
      title: 'Hyperscale Vault Colocation',
      desc: 'Biometric-isolated Tier IV suites engineered up to 80 kW per rack with redundant A+B solid-state bus feeds and carrier-neutral optical meet-me rooms.',
      specs: ['80 kW/rack liquid-ready density', '1.14 Simulated Design PUE', 'Dual biometric mantrap + 24/7 guard'],
      img: 'assets/images/sol-colocation-hall.jpg',
      alt: 'Private CoreStack enterprise colocation server vault cage'
    },
    baremetal: {
      title: 'Dedicated Bare-Metal & AI Pods',
      desc: 'Single-tenant EPYC and H200 liquid-cooled clusters with zero hypervisor tax, deterministic NVMe-oF storage fabric, and InfiniBand / 400GbE RoCEv2.',
      specs: ['Up to 8x H200 SXM per node', 'Zero noisy-neighbor isolation', 'Automated PXE & IPMI vault control'],
      img: 'assets/images/sol-baremetal-cloud.jpg',
      alt: 'High-density bare-metal GPU compute hall with liquid cooling'
    },
    interconnect: {
      title: 'Global Subsea Optical Interconnect',
      desc: 'Direct dark fiber and private Layer-1/Layer-2 DWDM waves linking North America, Europe, and APAC financial and cloud exchanges under sub-millisecond metro loops.',
      specs: ['400G / 800G coherent optical waves', 'Direct peering to 420+ networks', 'Hardware MACsec wire encryption'],
      img: 'assets/images/sol-subsea-fiber.jpg',
      alt: 'Glowing cyan and electric violet fiber-optic cables in optical tray'
    }
  };

  stageBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = stageData[btn.dataset.stageId];
      if (!item) return;
      stageBtns.forEach((b) => b.classList.toggle('active', b === btn));
      stageTitle.textContent = item.title;
      stageDesc.textContent = item.desc;
      stageImg.src = item.img;
      stageImg.alt = item.alt;
      stageSpecs.innerHTML = item.specs.map((s) => `<li class="font-mono" style="font-size:0.84rem;margin-bottom:0.4rem;">&gt; ${escapeHtml(s)}</li>`).join('');
    });
  });

  // S4: Interactive 3D Blade Rack Inspector
  const rackSlots = document.querySelectorAll('.rack-3d-slot');
  const rackChassis = document.getElementById('rack3dChassis');
  const rackInspector = document.getElementById('rackSlotDetails');
  const rackRotateBtn = document.getElementById('rackRotateBtn');
  let angle = -14;

  if (rackRotateBtn && rackChassis) {
    rackRotateBtn.addEventListener('click', () => {
      angle = angle === -14 ? 14 : angle === 14 ? 0 : -14;
      rackChassis.style.setProperty('--rack-ry', `${angle}deg`);
    });
  }

  const slotInfo = {
    spine: { name: 'U40-42 // Spine 400GbE Switch', detail: '51.2 Tbps non-blocking Clos fabric, QSFP-DD optical transceivers, dual hot-swap PSUs.', temp: '38°C', draw: '1.8 kW' },
    gpu: { name: 'U28-36 // H200 Liquid Compute Array', detail: '8x SXM GPUs per 4U chassis with direct-to-chip cold plates and 900 GB/s NVLink.', temp: '44°C', draw: '10.2 kW' },
    compute: { name: 'U16-24 // Dual-EPYC Bare-Metal Blade', detail: '256 physical cores, 1.5 TB DDR5 ECC, SR-IOV dual 200G SmartNICs.', temp: '39°C', draw: '4.6 kW' },
    storage: { name: 'U06-14 // NVMe-oF All-Flash Vault', detail: '24x E3.S Gen5 NVMe drives delivering 14M simulated IOPS with inline AES-256.', temp: '35°C', draw: '2.9 kW' },
    power: { name: 'U01-04 // Dual A+B Intelligent Bus PDU', detail: '415V 3-phase intelligent breaker telemetry with sub-cycle static transfer switch.', temp: '31°C', draw: '0.4 kW' }
  };

  rackSlots.forEach((slot) => {
    slot.addEventListener('click', () => {
      const info = slotInfo[slot.dataset.slot];
      if (!info || !rackInspector) return;
      rackSlots.forEach((s) => s.classList.toggle('active', s === slot));
      rackInspector.innerHTML = `
        <span class="status-badge status-sim" style="margin-bottom:0.75rem;">SIMULATED CHASSIS TELEMETRY</span>
        <h3 style="font-size:1.2rem;margin-bottom:0.5rem;">${escapeHtml(info.name)}</h3>
        <p class="text-muted" style="margin-bottom:1.1rem;">${escapeHtml(info.detail)}</p>
        <div class="grid-2" style="gap:0.75rem;">
          <div class="hud-stat"><div class="hud-stat-val">${info.temp}</div><div class="hud-stat-label">Coolant Delta</div></div>
          <div class="hud-stat"><div class="hud-stat-val">${info.draw}</div><div class="hud-stat-label">Nominal Draw</div></div>
        </div>
      `;
    });
  });
}

/* ABOUT PAGE */
function initAboutPage() {
  const nodeBox = document.getElementById('facilityNodePanel');
  initTopologyCanvas('aboutTopologyCanvas', (node) => {
    if (!nodeBox) return;
    nodeBox.innerHTML = `
      <div class="eyebrow" style="margin-bottom:0.6rem;">REGION // ${escapeHtml(node.id)}</div>
      <h3 style="margin-bottom:0.5rem;">${escapeHtml(node.label)} Hyperscale Campus</h3>
      <div class="grid-2" style="gap:0.75rem;margin-top:1rem;">
        <div class="hud-stat"><div class="hud-stat-val">${escapeHtml(node.capacity)}</div><div class="hud-stat-label">Grid Capacity</div></div>
        <div class="hud-stat"><div class="hud-stat-val">${escapeHtml(node.pue)}</div><div class="hud-stat-label">Simulated PUE</div></div>
        <div class="hud-stat"><div class="hud-stat-val">${escapeHtml(node.latency)}</div><div class="hud-stat-label">Metro Loop RTT</div></div>
        <div class="hud-stat"><div class="hud-stat-val">${node.peers}+</div><div class="hud-stat-label">Carrier Peers</div></div>
      </div>
    `;
  });

  // Engineering Domain Filter
  const filterBtns = document.querySelectorAll('[data-eng-filter]');
  const cards = document.querySelectorAll('[data-eng-cat]');
  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const cat = btn.dataset.engFilter;
      filterBtns.forEach((b) => b.classList.toggle('active', b === btn));
      cards.forEach((c) => {
        c.style.display = (cat === 'all' || c.dataset.engCat === cat) ? '' : 'none';
      });
    });
  });
}

/* SOLUTIONS PAGE */
function initSolutionsPage() {
  // Power density slider
  const slider = document.getElementById('powerDensitySlider');
  const kwOut = document.getElementById('densityKwVal');
  const coolingOut = document.getElementById('densityCoolMode');
  const pueOut = document.getElementById('densityPueEst');
  if (slider && kwOut) {
    const update = () => {
      const kw = parseInt(slider.value, 10);
      kwOut.textContent = `${kw} kW / Rack`;
      if (kw <= 22) {
        coolingOut.textContent = 'Hot/Cold Aisle Containment (Air)';
        pueOut.textContent = '1.24';
      } else if (kw <= 45) {
        coolingOut.textContent = 'Rear-Door Heat Exchanger Hybrid';
        pueOut.textContent = '1.17';
      } else {
        coolingOut.textContent = 'Direct-to-Chip Liquid Manifold';
        pueOut.textContent = '1.11';
      }
    };
    slider.addEventListener('input', update);
    update();
  }

  // Topology canvas
  const topoOut = document.getElementById('solutionsTopoOut');
  initTopologyCanvas('solutionsTopoCanvas', (node) => {
    if (topoOut) {
      topoOut.textContent = `Selected Exchange: ${node.label} (${node.id}) — ${node.peers}+ Carrier Peers | Metro RTT ${node.latency}`;
    }
  });

  // Workload Sizing Estimator
  const calcBtn = document.getElementById('sizingCalcBtn');
  const calcOut = document.getElementById('sizingResult');
  if (calcBtn && calcOut) {
    calcBtn.addEventListener('click', () => {
      const racks = parseInt(document.getElementById('estRacks').value || '4', 10);
      const profile = document.getElementById('estWorkload').value;
      const kwPerRack = profile === 'ai' ? 55 : profile === 'storage' ? 18 : 26;
      const totalKw = racks * kwPerRack;
      calcOut.innerHTML = `
        <strong>Estimated Specification:</strong> ${racks} Cabinet(s) &times; ${kwPerRack} kW = <span class="text-cyan font-mono">${totalKw} kW</span> total critical load.
        Recommended Topology: <span class="font-mono">${profile === 'ai' ? 'Liquid Direct-to-Chip + Dual 400GbE' : 'A+B 415V Redundant Bus + 100GbE Clos'}</span>.
        <a href="contact.html" class="text-cyan" style="text-decoration:underline;margin-left:0.5rem;">Request Engineering Proposal &rarr;</a>
      `;
    });
  }
}

/* INFRASTRUCTURE PAGE */
function initInfrastructurePage() {
  // Interactive Server Spec Matrix Search/Filter/Sort from Store
  const tbody = document.getElementById('infraMatrixBody');
  const search = document.getElementById('infraSearch');
  const regionFilter = document.getElementById('infraRegionFilter');
  let sortAsc = true;

  if (tbody) {
    const render = () => {
      const q = (search?.value || '').toLowerCase();
      const reg = regionFilter?.value || 'all';
      let rows = Store.getServers().filter((s) => {
        const matchQ = !q || s.hostname.toLowerCase().includes(q) || s.tier.toLowerCase().includes(q) || s.cpu.toLowerCase().includes(q);
        const matchR = reg === 'all' || s.region === reg;
        return matchQ && matchR;
      });
      rows.sort((a, b) => sortAsc ? a.ramGb - b.ramGb : b.ramGb - a.ramGb);
      tbody.innerHTML = rows.map((s) => `
        <tr>
          <td class="font-mono" style="color:var(--cyan-plasma);">${escapeHtml(s.id)}</td>
          <td><strong>${escapeHtml(s.tier)}</strong><div class="font-mono text-muted" style="font-size:0.76rem;">${escapeHtml(s.cpu)}</div></td>
          <td class="font-mono">${s.ramGb} GB</td>
          <td class="font-mono">${s.storageTb} TB NVMe</td>
          <td class="font-mono">${s.region}</td>
          <td><span class="status-badge ${s.status === 'Online' ? 'status-nominal' : s.status === 'Maintenance' ? 'status-warning' : 'status-critical'}">${escapeHtml(s.status)}</span></td>
        </tr>
      `).join('') || '<tr><td colspan="6" class="text-muted" style="text-align:center;padding:1.5rem;">No matching server profiles found.</td></tr>';
    };

    search?.addEventListener('input', render);
    regionFilter?.addEventListener('change', render);
    document.getElementById('sortRamBtn')?.addEventListener('click', () => { sortAsc = !sortAsc; render(); });
    render();
  }

  // Exploded chassis interactive layer descriptions
  const layers = document.querySelectorAll('.exploded-layer');
  const layerDetail = document.getElementById('explodedDetail');
  const layerMap = {
    bezel: 'Anodized Titanium Airflow Bezel — High-porosity hexagonal EMI shield with hot-swap OLED asset telemetry display.',
    compute: 'Dual-Socket Compute Plane — Up to 256 Zen/Xeon cores with 24-channel DDR5 ECC memory running at 5600 MT/s.',
    cooling: 'Direct-to-Chip Copper Cold-Plate — Micro-channel sealed glycol/water manifold removing up to 85% of rack heat at liquid loop level.',
    nvme: 'Gen5 NVMe-oF Storage Backplane — 24 hot-pluggable E3.S drives on dual PCIe Gen5 switches with hardware AES-XTS encryption.'
  };
  layers.forEach((l) => {
    l.addEventListener('click', () => {
      layers.forEach((x) => x.classList.toggle('active', x === l));
      if (layerDetail) layerDetail.textContent = layerMap[l.dataset.layer] || '';
    });
  });

  // Bandwidth Calculator
  const portsInput = document.getElementById('switchPorts');
  const speedSelect = document.getElementById('portSpeed');
  const bwResult = document.getElementById('bwTotalOut');
  const calcBw = () => {
    if (!portsInput || !speedSelect || !bwResult) return;
    const totalGbps = (parseInt(portsInput.value || '16', 10) * parseInt(speedSelect.value || '400', 10));
    bwResult.textContent = totalGbps >= 1000 ? `${(totalGbps / 1000).toFixed(1)} Tbps` : `${totalGbps} Gbps`;
  };
  portsInput?.addEventListener('input', calcBw);
  speedSelect?.addEventListener('change', calcBw);
  calcBw();
}

/* SECURITY PAGE */
function initSecurityPage() {
  const rings = document.querySelectorAll('.onion-ring');
  const ringOut = document.getElementById('onionLayerInfo');
  const ringData = {
    edge: { title: 'Layer 1 // Anycast Volumetric Edge Scrubbing', desc: 'Tbps-scale BGP flowspec mitigation drops malformed volumetric floods before packets touch core optical trunks.' },
    perimeter: { title: 'Layer 2 // Biometric Mantrap & Ballistic Perimeter', desc: 'Dual-gate pressurized airlocks requiring palm-vein + iris verification plus FIDO2 physical key handshake.' },
    network: { title: 'Layer 3 // Wire-Speed MACsec & Micro-Segmentation', desc: 'Dedicated VLAN/VXLAN fabric overlays encrypted at line rate via IEEE 802.1AE optical transceivers.' },
    compute: { title: 'Layer 4 // Confidential Compute & FIPS 140-3 HSM', desc: 'Hardware Root-of-Trust attestation ensures signed firmware images and encrypted enclave memory pages.' },
    audit: { title: 'Layer 5 // Immutable WORM Audit & Telemetry Ledger', desc: 'Cryptographically chained operational audit trails archived to isolated cold-storage vaults.' }
  };
  rings.forEach((r) => {
    r.addEventListener('click', () => {
      const info = ringData[r.dataset.ring];
      if (!info || !ringOut) return;
      rings.forEach((x) => x.classList.toggle('active', x === r));
      ringOut.innerHTML = `<h3 style="margin-bottom:0.5rem;">${escapeHtml(info.title)}</h3><p class="text-muted">${escapeHtml(info.desc)}</p>`;
    });
  });

  // RPO/RTO Slider
  const rpoSlider = document.getElementById('rpoSlider');
  const rpoOut = document.getElementById('rpoReadout');
  if (rpoSlider && rpoOut) {
    const sync = () => {
      const val = parseInt(rpoSlider.value, 10);
      rpoOut.textContent = val <= 15
        ? `Target Tier: Synchronous Active-Active (${val}s RPO / < 60s Automated Failover)`
        : `Target Tier: Asynchronous Cross-Region Snapshot (${val}m RPO / 12m Automated Recovery)`;
    };
    rpoSlider.addEventListener('input', sync);
    sync();
  }

  // Failover Simulation Trigger
  const failBtn = document.getElementById('simFailoverBtn');
  const failLog = document.getElementById('simFailoverStatus');
  if (failBtn && failLog) {
    failBtn.addEventListener('click', () => {
      failLog.innerHTML = '<span class="status-badge status-warning">SIMULATED EVENT: US-EAST-VA1 Drain Triggered</span> Rerouting BGP Anycast to EU-WEST-FRA2 &amp; US-WEST-SJC2...';
      setTimeout(() => {
        failLog.innerHTML = '<span class="status-badge status-nominal">SIMULATED CUTOVER COMPLETE (42ms)</span> Zero simulated session drops; standby vault active.';
        showToast('Failover Simulation Complete', 'Traffic rerouted cleanly across standby regions (Simulated Demo).', 'success');
      }, 950);
    });
  }
}

/* MONITORING PAGE */
function initMonitoringPage() {
  // 90-Day Simulated Uptime Matrix
  const heatEl = document.getElementById('uptime90Grid');
  const dayOut = document.getElementById('uptimeDayInfo');
  if (heatEl) {
    let html = '';
    for (let i = 1; i <= 90; i++) {
      const isWarn = i === 34 || i === 71;
      html += `<button type="button" class="uptime-cell ${isWarn ? 'warn' : ''}" data-day="${i}" aria-label="Simulated Day ${i} status"></button>`;
    }
    heatEl.innerHTML = html;
    heatEl.querySelectorAll('.uptime-cell').forEach((cell) => {
      cell.addEventListener('click', () => {
        const d = cell.dataset.day;
        const warn = cell.classList.contains('warn');
        if (dayOut) {
          dayOut.textContent = warn
            ? `Simulated Day -${91 - d}: Minor BGP Flap mitigated automatically in 1.2s (99.98% daily window)`
            : `Simulated Day -${91 - d}: 100.00% Simulated Availability — Zero Incidents Reported`;
        }
      });
    });
  }

  // Simulated Live Telemetry Charts
  const netCanvas = document.getElementById('monNetworkChart');
  const utilCanvas = document.getElementById('monUtilChart');
  const toggleBtn = document.getElementById('toggleLiveSimBtn');
  let live = true;
  let ingress = [42, 48, 53, 61, 58, 66, 72, 69, 75, 71];
  let egress = [28, 31, 35, 39, 44, 41, 49, 46, 52, 48];
  const labels = ['-45s', '-40s', '-35s', '-30s', '-25s', '-20s', '-15s', '-10s', '-5s', 'NOW'];

  const renderCharts = () => {
    const c = getThemeColors();
    if (netCanvas) {
      drawLineChart(netCanvas, [
        { data: ingress, color: c.cyan, fill: c.cyanFill },
        { data: egress, color: c.violet, fill: c.violetFill }
      ], labels);
    }
    if (utilCanvas) {
      drawBarChart(utilCanvas, [
        { label: 'VA1-GPU', value: Math.round(ingress[ingress.length - 1]), unit: '%' },
        { label: 'FRA2-KVM', value: 64, unit: '%' },
        { label: 'SIN3-EDGE', value: Math.round(egress[egress.length - 1] + 24), unit: '%' },
        { label: 'TYO1-FIN', value: 47, unit: '%' },
        { label: 'SJC2-STO', value: 58, unit: '%' }
      ]);
    }
  };

  renderCharts();
  window.addEventListener('corestack:theme', renderCharts);
  window.addEventListener('resize', renderCharts);

  setInterval(() => {
    if (!live) return;
    ingress = [...ingress.slice(1), Math.max(25, Math.min(94, ingress[ingress.length - 1] + (Math.random() * 14 - 7)))];
    egress = [...egress.slice(1), Math.max(18, Math.min(82, egress[egress.length - 1] + (Math.random() * 10 - 5)))];
    renderCharts();
  }, 2200);

  toggleBtn?.addEventListener('click', () => {
    live = !live;
    toggleBtn.textContent = live ? 'Pause Simulated Stream' : 'Resume Simulated Stream';
  });
}

/* SUPPORT PAGE */
function initSupportPage() {
  // Diagnostic Decision Tree
  const diagBtns = document.querySelectorAll('[data-diag]');
  const diagOut = document.getElementById('diagPlaybook');
  const diagMap = {
    thermal: 'Playbook TH-09: Verify CDU pump differential pressure -> Inspect Rack cold-plate quick-disconnects -> Trigger automated power-cap throttle if Delta-T > 14°C.',
    bgp: 'Playbook NW-14: Poll BFD peer timer -> Isolate flapping QSFP-DD transceiver lane -> Shift prefix priority via RPKI-validated redundant spine.',
    nvme: 'Playbook ST-22: Query SMART media wear indicator -> Migrate Ceph placement group replicas -> Schedule hot-swap E3.S drive replacement window.',
    psu: 'Playbook PW-03: Confirm Bus B static transfer latch -> Check 415V PDU phase balance -> Dispatch Remote Hands hot-swap rectifier unit.'
  };
  diagBtns.forEach((b) => {
    b.addEventListener('click', () => {
      diagBtns.forEach((x) => x.classList.toggle('active', x === b));
      if (diagOut) diagOut.textContent = diagMap[b.dataset.diag] || '';
    });
  });

  // Before/After Optimization Slider
  const baRange = document.getElementById('baRange');
  const baContainer = document.getElementById('baCompare');
  if (baRange && baContainer) {
    const sync = () => baContainer.style.setProperty('--ba-split', `${baRange.value}%`);
    baRange.addEventListener('input', sync);
    sync();
  }
}

/* CONTACT PAGE */
function initContactPage() {
  document.querySelectorAll('[data-copy]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const val = btn.dataset.copy;
      try {
        await navigator.clipboard.writeText(val);
        showToast('Copied to Clipboard', val, 'success');
      } catch {
        showToast('Channel Address', val, 'info');
      }
    });
  });

  const form = document.getElementById('contactEnquiryForm');
  const feedback = document.getElementById('contactFormFeedback');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      let valid = true;
      form.querySelectorAll('[required]').forEach((field) => {
        const errEl = field.closest('.form-group')?.querySelector('.form-error');
        const ok = field.type === 'email'
          ? /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field.value.trim())
          : field.value.trim().length >= 2;
        field.classList.toggle('error', !ok);
        if (errEl) errEl.textContent = ok ? '' : 'Please enter a valid required value.';
        if (!ok) valid = false;
      });
      if (!valid) {
        showToast('Validation Error', 'Please review highlighted enquiry fields.', 'error');
        return;
      }

      const refId = `CS-ENQ-${Math.floor(10000 + Math.random() * 89999)}`;
      if (feedback) {
        feedback.innerHTML = `
          <div class="glass-panel" style="padding:1.25rem;border-color:var(--status-nominal);margin-top:1rem;">
            <span class="status-badge status-nominal">ENQUIRY LOGGED (SIMULATED DEMO)</span>
            <p style="margin-top:0.65rem;">Reference ID <strong class="font-mono text-cyan">${refId}</strong> generated. Solutions architecture review simulation confirmed for <strong>${escapeHtml(document.getElementById('cOrg').value)}</strong>.</p>
          </div>
        `;
      }
      form.reset();
      showToast('Consultation Request Submitted', `Reference ${refId} created (Demo).`, 'success');
    });
  }
}

/* MAINTENANCE & 404 */
function initUtilityPages() {
  initDiagnosticTraceCanvas('trace404Canvas', 'runTraceBtn', 'traceOutput');

  const cdHours = document.getElementById('cdHours');
  const cdMins = document.getElementById('cdMins');
  const cdSecs = document.getElementById('cdSecs');
  if (cdHours && cdMins && cdSecs) {
    let remaining = 2 * 3600 + 18 * 60 + 44;
    const tick = () => {
      const h = Math.floor(remaining / 3600);
      const m = Math.floor((remaining % 3600) / 60);
      const s = remaining % 60;
      cdHours.textContent = String(h).padStart(2, '0');
      cdMins.textContent = String(m).padStart(2, '0');
      cdSecs.textContent = String(s).padStart(2, '0');
      if (remaining > 0) remaining -= 1;
    };
    tick();
    setInterval(tick, 1000);
  }

  const notifyForm = document.getElementById('maintNotifyForm');
  if (notifyForm) {
    notifyForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const email = document.getElementById('maintEmail')?.value.trim() || '';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        showToast('Invalid Email', 'Enter a valid corporate address for status alerts.', 'error');
        return;
      }
      notifyForm.reset();
      showToast('Status Alert Registered', `Simulated cutover updates queued for ${email}.`, 'success');
    });
  }
}

document.addEventListener('DOMContentLoaded', () => {
  initTabs();
  const page = document.body.dataset.page;
  if (page === 'home') initHomePage();
  if (page === 'about') initAboutPage();
  if (page === 'solutions') initSolutionsPage();
  if (page === 'infrastructure') initInfrastructurePage();
  if (page === 'security') initSecurityPage();
  if (page === 'monitoring') initMonitoringPage();
  if (page === 'support') initSupportPage();
  if (page === 'contact') initContactPage();
  if (page === '404' || page === 'maintenance') initUtilityPages();
});
