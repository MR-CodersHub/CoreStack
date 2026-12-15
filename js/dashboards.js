/* ==========================================================================
   CORESTACK — USER & ADMIN DASHBOARD CONTROLLERS (CRUD, CHARTS, SETTINGS)
   ========================================================================== */

import { Store } from './store.js';
import { showToast, escapeHtml } from './core.js';
import { drawLineChart, drawBarChart, getThemeColors } from './charts.js';

function statusClass(status) {
  if (status === 'Online' || status === 'Resolved' || status === 'Completed' || status === 'Approved') return 'status-nominal';
  if (status === 'Maintenance' || status === 'In Progress' || status === 'Scheduled') return 'status-warning';
  return 'status-critical';
}

/* ==========================================================================
   USER DASHBOARD
   ========================================================================== */
function initUserDashboard() {
  const session = Store.getSession() || {
    name: 'Elena Vance (Demo)',
    org: 'Apex Orbital AI',
    email: 'elena.vance@apexorbital.demo',
    phone: '+1 (571) 555-0194',
    tier: 'Hyperscale Colocation + Bare-Metal',
    region: 'US-EAST-VA1'
  };

  // S1: Welcome & KPIs
  const greetEl = document.getElementById('userGreeting');
  if (greetEl) greetEl.textContent = `${session.name} // ${session.org}`;

  const renderUserOverview = () => {
    const servers = Store.getServers();
    const tickets = Store.getTickets();
    document.getElementById('uKpiNodes').textContent = String(servers.length);
    document.getElementById('uKpiOnline').textContent = String(servers.filter((s) => s.status === 'Online').length);
    document.getElementById('uKpiPower').textContent = `${servers.reduce((acc, s) => acc + Number(s.powerKw), 0).toFixed(1)} kW`;
    document.getElementById('uKpiTickets').textContent = String(tickets.filter((t) => t.status !== 'Resolved').length);
  };
  renderUserOverview();

  // S2: Active Assets Search/Filter
  const assetBody = document.getElementById('userAssetBody');
  const assetSearch = document.getElementById('userAssetSearch');
  const assetStatus = document.getElementById('userAssetStatus');

  const renderAssets = () => {
    if (!assetBody) return;
    const q = (assetSearch?.value || '').toLowerCase();
    const st = assetStatus?.value || 'all';
    const list = Store.getServers().filter((s) => {
      const mQ = !q || s.hostname.toLowerCase().includes(q) || s.tier.toLowerCase().includes(q) || s.region.toLowerCase().includes(q);
      const mS = st === 'all' || s.status === st;
      return mQ && mS;
    });

    assetBody.innerHTML = list.map((s) => `
      <tr>
        <td class="font-mono text-cyan">${escapeHtml(s.id)}</td>
        <td><strong>${escapeHtml(s.hostname)}</strong><div class="text-muted" style="font-size:0.78rem;">${escapeHtml(s.tier)}</div></td>
        <td class="font-mono">${escapeHtml(s.region)}</td>
        <td class="font-mono">${s.loadPct}% / ${s.tempC}&deg;C</td>
        <td><span class="status-badge ${statusClass(s.status)}">${escapeHtml(s.status)}</span></td>
      </tr>
    `).join('') || '<tr><td colspan="5" style="text-align:center;padding:1.25rem;" class="text-muted">No matching infrastructure assets.</td></tr>';
  };
  assetSearch?.addEventListener('input', renderAssets);
  assetStatus?.addEventListener('change', renderAssets);
  renderAssets();

  // S3: Simulated Node Monitoring Chart
  const nodeSelect = document.getElementById('userMonitorNode');
  const chartCanvas = document.getElementById('userTelChart');
  const drawUserTel = () => {
    if (!chartCanvas) return;
    const base = nodeSelect ? (nodeSelect.selectedIndex * 9 + 35) : 45;
    const cpu = Array.from({ length: 10 }, (_, i) => Math.min(96, Math.round(base + Math.sin(i * 0.8) * 14 + (i % 3) * 4)));
    const mem = Array.from({ length: 10 }, (_, i) => Math.min(94, Math.round(base + 12 + Math.cos(i * 0.5) * 7)));
    const c = getThemeColors();
    drawLineChart(chartCanvas, [
      { data: cpu, color: c.cyan, fill: c.cyanFill },
      { data: mem, color: c.violet, fill: c.violetFill }
    ], ['00:00', '03:00', '06:00', '09:00', '12:00', '15:00', '18:00', '21:00', '23:00', 'NOW']);
  };
  if (nodeSelect) {
    nodeSelect.innerHTML = Store.getServers().map((s) => `<option value="${escapeHtml(s.id)}">${escapeHtml(s.hostname)} (${escapeHtml(s.region)})</option>`).join('');
    nodeSelect.addEventListener('change', drawUserTel);
  }
  drawUserTel();
  window.addEventListener('corestack:theme', drawUserTel);
  window.addEventListener('resize', drawUserTel);

  // S4: Service Requests & Maintenance History
  const maintBody = document.getElementById('userMaintBody');
  const renderMaint = () => {
    if (!maintBody) return;
    maintBody.innerHTML = Store.getMaintenance().map((m) => `
      <tr>
        <td class="font-mono text-cyan">${escapeHtml(m.id)}</td>
        <td><strong>${escapeHtml(m.title)}</strong><div class="font-mono text-muted" style="font-size:0.76rem;">${escapeHtml(m.region)}</div></td>
        <td class="font-mono">${escapeHtml(m.window)}</td>
        <td><span class="status-badge ${statusClass(m.status)}">${escapeHtml(m.status)}</span></td>
      </tr>
    `).join('');
  };
  renderMaint();

  // S5: Support Tickets & Notifications
  const ticketList = document.getElementById('userTicketList');
  const notifList = document.getElementById('userNotifList');

  const renderTickets = () => {
    if (!ticketList) return;
    ticketList.innerHTML = Store.getTickets().map((t) => `
      <div class="glass-panel" style="padding:1rem;margin-bottom:0.75rem;">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:0.75rem;flex-wrap:wrap;">
          <span class="font-mono text-cyan">${escapeHtml(t.id)} // ${escapeHtml(t.category)}</span>
          <span class="status-badge ${statusClass(t.status)}">${escapeHtml(t.status)}</span>
        </div>
        <strong style="display:block;margin-top:0.35rem;">${escapeHtml(t.subject)}</strong>
        <div class="font-mono text-muted" style="font-size:0.76rem;margin-top:0.25rem;">Priority: ${escapeHtml(t.priority)} | Opened: ${escapeHtml(t.created)}</div>
      </div>
    `).join('');
  };

  const renderNotifications = () => {
    if (!notifList) return;
    const notes = Store.getNotifications();
    notifList.innerHTML = notes.map((n) => `
      <div class="glass-panel" style="padding:0.9rem;margin-bottom:0.65rem;border-left:3px solid ${n.unread ? 'var(--cyan-plasma)' : 'var(--border-subtle)'};">
        <div style="display:flex;justify-content:space-between;gap:0.5rem;">
          <strong style="font-size:0.88rem;">${escapeHtml(n.title)}</strong>
          <button type="button" class="btn btn-sm btn-ghost" data-dismiss-note="${escapeHtml(n.id)}" style="padding:0.2rem 0.5rem;font-size:0.72rem;">Dismiss</button>
        </div>
        <p class="text-muted" style="font-size:0.82rem;margin-top:0.25rem;">${escapeHtml(n.detail)}</p>
      </div>
    `).join('') || '<p class="text-muted">All notifications cleared.</p>';

    notifList.querySelectorAll('[data-dismiss-note]').forEach((b) => {
      b.addEventListener('click', () => {
        Store.saveNotifications(Store.getNotifications().filter((x) => x.id !== b.dataset.dismissNote));
        renderNotifications();
      });
    });
  };

  document.getElementById('newTicketForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const subject = document.getElementById('tSubject').value.trim();
    const category = document.getElementById('tCategory').value;
    const priority = document.getElementById('tPriority').value;
    if (subject.length < 4) {
      showToast('Invalid Request', 'Provide a descriptive service subject.', 'error');
      return;
    }
    const tickets = Store.getTickets();
    const newT = {
      id: `INC-${Math.floor(8510 + Math.random() * 480)}`,
      subject,
      category,
      priority,
      status: 'Open',
      created: '2026-12-15',
      requester: session.name
    };
    tickets.unshift(newT);
    Store.saveTickets(tickets);
    e.target.reset();
    renderTickets();
    renderUserOverview();
    showToast('Service Ticket Opened', `${newT.id} queued for NOC triage (Demo).`, 'success');
  });

  renderTickets();
  renderNotifications();

  // S6: Profile & Account Settings
  const pName = document.getElementById('profName');
  const pOrg = document.getElementById('profOrg');
  const pEmail = document.getElementById('profEmail');
  if (pName) pName.value = session.name;
  if (pOrg) pOrg.value = session.org;
  if (pEmail) pEmail.value = session.email;

  document.getElementById('userProfileForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const updated = { ...session, name: pName.value.trim() || session.name, org: pOrg.value.trim() || session.org };
    Store.setSession(updated, true);
    if (greetEl) greetEl.textContent = `${updated.name} // ${updated.org}`;
    showToast('Profile Saved', 'Local session metadata updated.', 'success');
  });

  document.getElementById('logoutBtn')?.addEventListener('click', () => {
    Store.clearSession();
    showToast('Signed Out', 'Local session cleared.', 'info');
    setTimeout(() => { window.location.href = 'login.html'; }, 550);
  });
}

/* ==========================================================================
   ADMIN DASHBOARD (FULL CRUD, ASSETS, HEATMAP, MAINTENANCE, ANALYTICS)
   ========================================================================== */
function initAdminDashboard() {
  let sortCol = 'id';
  let sortAsc = true;

  // S1: Executive KPIs
  const updateKpis = () => {
    const servers = Store.getServers();
    const assets = Store.getAssets();
    const tickets = Store.getTickets();
    const totalKw = servers.reduce((a, b) => a + Number(b.powerKw), 0);
    const degraded = servers.filter((s) => s.status !== 'Online').length;

    document.getElementById('admTotalServers').textContent = String(servers.length);
    document.getElementById('admTotalAssets').textContent = String(assets.length);
    document.getElementById('admPowerLoad').textContent = `${totalKw.toFixed(1)} kW`;
    document.getElementById('admOpenAlerts').textContent = String(degraded + tickets.filter((t) => t.status === 'Open').length);
  };

  // S2: Server Inventory CRUD
  const tbody = document.getElementById('adminServerBody');
  const searchIn = document.getElementById('admSearch');
  const statusFilter = document.getElementById('admStatusFilter');
  const regionFilter = document.getElementById('admRegionFilter');

  const modal = document.getElementById('serverModal');
  const modalTitle = document.getElementById('serverModalTitle');
  const modalForm = document.getElementById('serverCrudForm');

  const openModal = (server = null) => {
    modal.classList.add('open');
    document.getElementById('srvEditIndex').value = server ? server.id : '';
    modalTitle.textContent = server ? `Edit Node // ${server.id}` : 'Provision New Server Node';
    document.getElementById('srvId').value = server ? server.id : `CS-VA1-BL${Math.floor(20 + Math.random() * 79)}`;
    document.getElementById('srvId').readOnly = Boolean(server);
    document.getElementById('srvHost').value = server ? server.hostname : '';
    document.getElementById('srvRegion').value = server ? server.region : 'US-EAST-VA1';
    document.getElementById('srvTier').value = server ? server.tier : 'Bare-Metal Compute';
    document.getElementById('srvCpu').value = server ? server.cpu : '2x EPYC 9654';
    document.getElementById('srvRam').value = server ? server.ramGb : 512;
    document.getElementById('srvStorage').value = server ? server.storageTb : 30.7;
    document.getElementById('srvPower').value = server ? server.powerKw : 4.2;
    document.getElementById('srvStatus').value = server ? server.status : 'Online';
  };

  document.getElementById('addServerBtn')?.addEventListener('click', () => openModal(null));
  document.getElementById('closeServerModal')?.addEventListener('click', () => modal.classList.remove('open'));

  modalForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const editId = document.getElementById('srvEditIndex').value;
    const item = {
      id: document.getElementById('srvId').value.trim(),
      hostname: document.getElementById('srvHost').value.trim(),
      region: document.getElementById('srvRegion').value,
      tier: document.getElementById('srvTier').value.trim(),
      cpu: document.getElementById('srvCpu').value.trim(),
      ramGb: parseInt(document.getElementById('srvRam').value, 10) || 256,
      storageTb: parseFloat(document.getElementById('srvStorage').value) || 15.3,
      powerKw: parseFloat(document.getElementById('srvPower').value) || 3.5,
      loadPct: Math.floor(32 + Math.random() * 45),
      tempC: Math.floor(35 + Math.random() * 14),
      status: document.getElementById('srvStatus').value
    };

    const list = Store.getServers();
    if (editId) {
      const idx = list.findIndex((s) => s.id === editId);
      if (idx > -1) list[idx] = { ...list[idx], ...item };
      showToast('Server Updated', `${item.hostname} saved to local store.`, 'success');
    } else {
      list.unshift(item);
      showToast('Server Provisioned', `${item.hostname} added to fleet inventory.`, 'success');
    }
    Store.saveServers(list);
    modal.classList.remove('open');
    renderAllAdmin();
  });

  const renderServers = () => {
    if (!tbody) return;
    const q = (searchIn?.value || '').toLowerCase();
    const st = statusFilter?.value || 'all';
    const rg = regionFilter?.value || 'all';

    const list = Store.getServers()
      .filter((s) => {
        const mQ = !q || s.id.toLowerCase().includes(q) || s.hostname.toLowerCase().includes(q) || s.tier.toLowerCase().includes(q);
        const mS = st === 'all' || s.status === st;
        const mR = rg === 'all' || s.region === rg;
        return mQ && mS && mR;
      })
      .sort((a, b) => {
        const va = a[sortCol], vb = b[sortCol];
        if (typeof va === 'number') return sortAsc ? va - vb : vb - va;
        return sortAsc ? String(va).localeCompare(String(vb)) : String(vb).localeCompare(String(va));
      });

    tbody.innerHTML = list.map((s) => `
      <tr>
        <td class="font-mono text-cyan">${escapeHtml(s.id)}</td>
        <td><strong>${escapeHtml(s.hostname)}</strong><div class="text-muted" style="font-size:0.75rem;">${escapeHtml(s.tier)}</div></td>
        <td class="font-mono">${escapeHtml(s.region)}</td>
        <td class="font-mono">${s.ramGb} GB / ${s.storageTb} TB</td>
        <td class="font-mono">${s.powerKw} kW</td>
        <td><span class="status-badge ${statusClass(s.status)}">${escapeHtml(s.status)}</span></td>
        <td>
          <div style="display:flex;gap:0.4rem;">
            <button type="button" class="btn btn-sm btn-secondary" data-edit-srv="${escapeHtml(s.id)}">Edit</button>
            <button type="button" class="btn btn-sm btn-danger" data-del-srv="${escapeHtml(s.id)}">Del</button>
          </div>
        </td>
      </tr>
    `).join('') || '<tr><td colspan="7" style="text-align:center;padding:1.5rem;" class="text-muted">No inventory items match filters.</td></tr>';

    tbody.querySelectorAll('[data-edit-srv]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const srv = Store.getServers().find((x) => x.id === btn.dataset.editSrv);
        if (srv) openModal(srv);
      });
    });

    tbody.querySelectorAll('[data-del-srv]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.dataset.delSrv;
        Store.saveServers(Store.getServers().filter((x) => x.id !== target));
        showToast('Node Decommissioned', `Removed ${target} from local inventory.`, 'warn');
        renderAllAdmin();
      });
    });
  };

  document.querySelectorAll('[data-sort-col]').forEach((th) => {
    th.addEventListener('click', () => {
      const col = th.dataset.sortCol;
      if (sortCol === col) sortAsc = !sortAsc;
      else { sortCol = col; sortAsc = true; }
      renderServers();
    });
  });

  searchIn?.addEventListener('input', renderServers);
  statusFilter?.addEventListener('change', renderServers);
  regionFilter?.addEventListener('change', renderServers);

  // S3: Infrastructure Assets CRUD / Toggle
  const assetListEl = document.getElementById('admAssetsGrid');
  const renderAssets = () => {
    if (!assetListEl) return;
    assetListEl.innerHTML = Store.getAssets().map((a) => `
      <div class="glass-panel" style="padding:1.15rem;">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:0.5rem;margin-bottom:0.5rem;">
          <span class="font-mono text-cyan" style="font-size:0.76rem;">${escapeHtml(a.id)}</span>
          <span class="status-badge ${statusClass(a.status)}">${escapeHtml(a.status)}</span>
        </div>
        <h3 style="font-size:1rem;margin-bottom:0.35rem;">${escapeHtml(a.name)}</h3>
        <p class="font-mono text-muted" style="font-size:0.78rem;margin-bottom:0.9rem;">${escapeHtml(a.category)} &bull; ${escapeHtml(a.capacity)}</p>
        <div style="display:flex;gap:0.5rem;flex-wrap:wrap;">
          <button type="button" class="btn btn-sm btn-secondary" data-cycle-asset="${escapeHtml(a.id)}">Cycle Status</button>
          <button type="button" class="btn btn-sm btn-danger" data-remove-asset="${escapeHtml(a.id)}">Remove</button>
        </div>
      </div>
    `).join('');

    assetListEl.querySelectorAll('[data-cycle-asset]').forEach((b) => {
      b.addEventListener('click', () => {
        const order = ['Online', 'Maintenance', 'Degraded'];
        const list = Store.getAssets().map((a) => {
          if (a.id !== b.dataset.cycleAsset) return a;
          return { ...a, status: order[(order.indexOf(a.status) + 1) % order.length] };
        });
        Store.saveAssets(list);
        renderAllAdmin();
      });
    });

    assetListEl.querySelectorAll('[data-remove-asset]').forEach((b) => {
      b.addEventListener('click', () => {
        Store.saveAssets(Store.getAssets().filter((a) => a.id !== b.dataset.removeAsset));
        renderAllAdmin();
      });
    });
  };

  document.getElementById('addAssetForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('newAssetName').value.trim();
    const cat = document.getElementById('newAssetCat').value;
    const cap = document.getElementById('newAssetCap').value.trim();
    if (name.length < 3) return;
    const list = Store.getAssets();
    list.unshift({
      id: `AST-${Math.floor(100 + Math.random() * 899)}`,
      name,
      category: cat,
      region: 'US-EAST-VA1',
      capacity: cap || 'Nominal Spec',
      status: 'Online'
    });
    Store.saveAssets(list);
    e.target.reset();
    showToast('Infrastructure Asset Added', name, 'success');
    renderAllAdmin();
  });

  // S4: Rack Heatmap & Telemetry Simulation
  const heatmapEl = document.getElementById('admHeatmapGrid');
  const renderHeatmap = () => {
    if (!heatmapEl) return;
    heatmapEl.innerHTML = Store.getServers().map((s) => {
      const border = s.loadPct > 80 || s.status === 'Degraded' ? 'var(--status-critical)' : s.status === 'Maintenance' ? 'var(--status-warning)' : 'var(--status-nominal)';
      return `
        <div class="heat-node" style="border-color:${border};">
          <div class="font-mono" style="font-size:0.72rem;color:${border};">${escapeHtml(s.id)}</div>
          <strong style="font-size:0.95rem;display:block;margin-block:0.2rem;">${s.loadPct}% Load</strong>
          <div class="font-mono text-muted" style="font-size:0.74rem;">${s.tempC}&deg;C &bull; ${escapeHtml(s.status)}</div>
        </div>
      `;
    }).join('');
  };

  document.getElementById('simSpikeBtn')?.addEventListener('click', () => {
    const updated = Store.getServers().map((s, idx) => idx === 0 ? { ...s, loadPct: 94, tempC: 57, status: 'Degraded' } : s);
    Store.saveServers(updated);
    showToast('Simulated Spike Triggered', 'Node CS-VA1-BL01 elevated to 94% load (Demo).', 'warn');
    renderAllAdmin();
  });

  document.getElementById('simResetBtn')?.addEventListener('click', () => {
    const updated = Store.getServers().map((s) => ({ ...s, loadPct: 48, tempC: 39, status: 'Online' }));
    Store.saveServers(updated);
    showToast('Fleet Normalized', 'All nodes returned to nominal simulated range.', 'success');
    renderAllAdmin();
  });

  // S5: Maintenance & Service Request Queue
  const maintBody = document.getElementById('admMaintBody');
  const ticketQueue = document.getElementById('admTicketBody');

  const renderOpsQueues = () => {
    if (maintBody) {
      maintBody.innerHTML = Store.getMaintenance().map((m) => `
        <tr>
          <td class="font-mono text-cyan">${escapeHtml(m.id)}</td>
          <td><strong>${escapeHtml(m.title)}</strong><div class="font-mono text-muted" style="font-size:0.75rem;">${escapeHtml(m.region)} &bull; ${escapeHtml(m.window)}</div></td>
          <td><span class="status-badge ${statusClass(m.status)}">${escapeHtml(m.status)}</span></td>
          <td><button type="button" class="btn btn-sm btn-secondary" data-complete-mnt="${escapeHtml(m.id)}">Mark Complete</button></td>
        </tr>
      `).join('');

      maintBody.querySelectorAll('[data-complete-mnt]').forEach((b) => {
        b.addEventListener('click', () => {
          Store.saveMaintenance(Store.getMaintenance().map((m) => m.id === b.dataset.completeMnt ? { ...m, status: 'Completed' } : m));
          renderOpsQueues();
        });
      });
    }

    if (ticketQueue) {
      ticketQueue.innerHTML = Store.getTickets().map((t) => `
        <tr>
          <td class="font-mono text-cyan">${escapeHtml(t.id)}</td>
          <td><strong>${escapeHtml(t.subject)}</strong><div class="text-muted" style="font-size:0.76rem;">By ${escapeHtml(t.requester)} &bull; ${escapeHtml(t.priority)}</div></td>
          <td><span class="status-badge ${statusClass(t.status)}">${escapeHtml(t.status)}</span></td>
          <td><button type="button" class="btn btn-sm btn-secondary" data-resolve-tkt="${escapeHtml(t.id)}">Resolve</button></td>
        </tr>
      `).join('');

      ticketQueue.querySelectorAll('[data-resolve-tkt]').forEach((b) => {
        b.addEventListener('click', () => {
          Store.saveTickets(Store.getTickets().map((t) => t.id === b.dataset.resolveTkt ? { ...t, status: 'Resolved' } : t));
          renderAllAdmin();
        });
      });
    }
  };

  document.getElementById('scheduleMaintForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const title = document.getElementById('mntTitle').value.trim();
    const region = document.getElementById('mntRegion').value;
    const windowVal = document.getElementById('mntWindow').value.trim();
    if (title.length < 3) return;
    const list = Store.getMaintenance();
    list.unshift({
      id: `MNT-${Math.floor(410 + Math.random() * 580)}`,
      title,
      region,
      window: windowVal || '2026-12-22 03:00 UTC',
      duration: '45 min',
      status: 'Scheduled'
    });
    Store.saveMaintenance(list);
    e.target.reset();
    showToast('Maintenance Scheduled', title, 'success');
    renderOpsQueues();
  });

  // S6: Analytics Chart, Export & Admin Settings
  const admChart = document.getElementById('admAnalyticsChart');
  const renderAnalytics = () => {
    if (!admChart) return;
    const servers = Store.getServers();
    const regions = ['US-EAST-VA1', 'EU-WEST-FRA2', 'AP-SOUTH-SIN3', 'JP-EAST-TYO1'];
    const items = regions.map((r) => {
      const subset = servers.filter((s) => s.region === r);
      const avg = subset.length ? Math.round(subset.reduce((a, b) => a + b.loadPct, 0) / subset.length) : 0;
      return { label: r.split('-')[2] || r, value: avg, unit: '%' };
    });
    drawBarChart(admChart, items);
  };

  document.getElementById('exportJsonBtn')?.addEventListener('click', () => {
    const report = {
      generatedAt: new Date().toISOString(),
      disclaimer: 'CoreStack Simulated Infrastructure Demo Report',
      servers: Store.getServers(),
      assets: Store.getAssets(),
      tickets: Store.getTickets()
    };
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'corestack-simulated-ops-report.json';
    a.click();
    URL.revokeObjectURL(url);
    showToast('Report Exported', 'Downloaded simulated JSON inventory snapshot.', 'success');
  });

  document.getElementById('resetSeedDataBtn')?.addEventListener('click', () => {
    Store.resetDemoData();
    showToast('Demo Data Restored', 'Inventory, assets, and tickets restored to seed baseline.', 'info');
    renderAllAdmin();
  });

  const renderAllAdmin = () => {
    updateKpis();
    renderServers();
    renderAssets();
    renderHeatmap();
    renderOpsQueues();
    renderAnalytics();
  };

  renderAllAdmin();
  window.addEventListener('corestack:theme', renderAnalytics);
  window.addEventListener('resize', renderAnalytics);
}

document.addEventListener('DOMContentLoaded', () => {
  const dashLinks = document.querySelectorAll('.dash-nav-link');
  dashLinks.forEach((link) => {
    link.addEventListener('click', () => {
      dashLinks.forEach((l) => l.classList.remove('active'));
      link.classList.add('active');
    });
  });

  const page = document.body.dataset.page;
  if (page === 'user-dashboard') initUserDashboard();
  if (page === 'admin-dashboard') initAdminDashboard();
});
